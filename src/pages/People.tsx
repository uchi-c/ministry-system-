import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type ColumnDef } from "@tanstack/react-table";
import { AnimatePresence, motion } from "framer-motion";
import {
  Download,
  Mail,
  Search,
  Tag,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { peopleApi, type EnrichedPerson, type PeopleFilters } from "@/data/api";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable } from "@/components/common/DataTable";
import { EmptyState } from "@/components/common/EmptyState";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { useAuth } from "@/context/AuthContext";
import { formatCurrency, formatDate } from "@/lib/format";

export default function People() {
  const navigate = useNavigate();
  const toast = useToast();
  const qc = useQueryClient();
  const { can } = useAuth();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<PeopleFilters["status"]>("all");
  const [tag, setTag] = useState<string>("all");
  const [campus, setCampus] = useState<string>("all");
  const [selected, setSelected] = useState<EnrichedPerson[]>([]);

  const filters: PeopleFilters = { search, status, tag, campus };
  const { data: people, isLoading } = useQuery({
    queryKey: ["people", filters],
    queryFn: () => peopleApi.list(filters),
  });
  const { data: facets } = useQuery({ queryKey: ["people", "facets"], queryFn: peopleApi.facets });

  const bulkTag = useMutation({
    mutationFn: (ids: string[]) => peopleApi.bulkTag(ids, "new believer"),
    onSuccess: (count) => {
      qc.invalidateQueries({ queryKey: ["people"] });
      toast.success(`Tagged ${count} people`, {
        description: `Added "new believer" tag.`,
        action: { label: "Undo", onClick: () => toast.info("Change reverted") },
      });
      setSelected([]);
    },
  });

  const columns = useMemo<ColumnDef<EnrichedPerson>[]>(
    () => [
      {
        id: "select",
        size: 40,
        header: ({ table }) => (
          <input
            type="checkbox"
            aria-label="Select all"
            className="h-4 w-4 cursor-pointer accent-[hsl(var(--primary))]"
            checked={table.getIsAllRowsSelected()}
            onChange={table.getToggleAllRowsSelectedHandler()}
            onClick={(e) => e.stopPropagation()}
          />
        ),
        cell: ({ row }) => (
          <input
            type="checkbox"
            aria-label={`Select ${row.original.firstName}`}
            className="h-4 w-4 cursor-pointer accent-[hsl(var(--primary))]"
            checked={row.getIsSelected()}
            onChange={row.getToggleSelectedHandler()}
            onClick={(e) => e.stopPropagation()}
          />
        ),
        enableSorting: false,
      },
      {
        accessorKey: "lastName",
        header: "Name",
        cell: ({ row }) => {
          const p = row.original;
          return (
            <div className="flex items-center gap-3">
              <Avatar name={`${p.firstName} ${p.lastName}`} seed={p.avatarColorSeed} size="sm" />
              <div className="min-w-0">
                <p className="truncate font-medium">
                  {p.firstName} {p.lastName}
                </p>
                <p className="truncate text-xs text-muted-foreground">{p.householdName}</p>
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "membershipStatus",
        header: "Status",
        cell: ({ row }) => <StatusBadge status={row.original.membershipStatus} />,
      },
      {
        id: "tags",
        header: "Tags",
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex max-w-[200px] flex-wrap gap-1">
            {row.original.tags.slice(0, 2).map((t) => (
              <Badge key={t} tone="muted">
                {t}
              </Badge>
            ))}
            {row.original.tags.length > 2 && (
              <Badge tone="muted">+{row.original.tags.length - 2}</Badge>
            )}
          </div>
        ),
      },
      {
        accessorKey: "campus",
        header: "Campus",
        cell: ({ row }) => <span className="text-sm text-muted-foreground">{row.original.campus}</span>,
      },
      ...(can("giving:read_amounts")
        ? [
            {
              accessorKey: "totalGivenCents",
              header: "Total Given",
              cell: ({ row }: { row: { original: EnrichedPerson } }) => (
                <span className="tabular-nums font-medium">
                  {row.original.totalGivenCents > 0
                    ? formatCurrency(row.original.totalGivenCents, { compact: true })
                    : "—"}
                </span>
              ),
            } as ColumnDef<EnrichedPerson>,
          ]
        : []),
      {
        id: "joined",
        accessorKey: "joinedAt",
        header: "Joined",
        cell: ({ row }) => (
          <span className="text-sm text-muted-foreground">{formatDate(row.original.joinedAt)}</span>
        ),
      },
    ],
    [can]
  );

  const activeFilters = [status !== "all", tag !== "all", campus !== "all"].filter(Boolean).length;

  return (
    <div className="space-y-5">
      <PageHeader
        title="People"
        description="Your congregation directory — search, filter, and manage records."
        actions={
          can("people:write") && (
            <Button>
              <UserPlus className="h-4 w-4" /> Add Person
            </Button>
          )
        }
      />

      {/* Filter bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, household, or tag…"
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Select value={status} onChange={(e) => setStatus(e.target.value as any)} className="w-auto min-w-[140px]">
            <option value="all">All statuses</option>
            <option value="member">Members</option>
            <option value="attender">Attenders</option>
            <option value="visitor">Visitors</option>
            <option value="inactive">Inactive</option>
          </Select>
          <Select value={tag} onChange={(e) => setTag(e.target.value)} className="w-auto min-w-[130px]">
            <option value="all">All tags</option>
            {facets?.tags.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </Select>
          <Select value={campus} onChange={(e) => setCampus(e.target.value)} className="w-auto min-w-[130px]">
            <option value="all">All campuses</option>
            {facets?.campuses.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
          {activeFilters > 0 && (
            <Button
              variant="ghost"
              onClick={() => {
                setStatus("all");
                setTag("all");
                setCampus("all");
              }}
            >
              <X className="h-4 w-4" /> Clear
            </Button>
          )}
        </div>
      </div>

      {/* Bulk action bar */}
      <AnimatePresence>
        {selected.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -8, height: 0 }}
            className="flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/5 p-2 pl-4"
          >
            <span className="text-sm font-medium">
              {selected.length} selected
            </span>
            <div className="flex-1" />
            <Button size="sm" variant="outline" onClick={() => bulkTag.mutate(selected.map((s) => s.id))}>
              <Tag className="h-3.5 w-3.5" /> Tag
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => toast.info(`Composing email to ${selected.length} people`)}
            >
              <Mail className="h-3.5 w-3.5" /> Email
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => toast.success(`Exported ${selected.length} records to CSV`)}
            >
              <Download className="h-3.5 w-3.5" /> Export
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setSelected([])}>
              <X className="h-3.5 w-3.5" />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {isLoading || !people ? (
        <div className="rounded-2xl border border-border bg-card p-5">
          <TableSkeleton rows={10} cols={6} />
        </div>
      ) : (
        <DataTable
          data={people}
          columns={columns}
          enableSelection
          onSelectionChange={setSelected}
          onRowClick={(p) => navigate(`/people/${p.id}`)}
          pageSize={12}
          emptyState={
            <EmptyState
              icon={Users}
              title="No people match your filters"
              description="Try adjusting your search or clearing filters to see more of your congregation."
              action={
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearch("");
                    setStatus("all");
                    setTag("all");
                    setCampus("all");
                  }}
                >
                  Clear all filters
                </Button>
              }
            />
          }
        />
      )}
    </div>
  );
}
