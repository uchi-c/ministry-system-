import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Clock, Mic2, Play, Search, Video } from "lucide-react";
import { sermonsApi } from "@/data/api";
import { PageHeader } from "@/components/common/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Input, Select } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { formatDate } from "@/lib/format";

export default function Sermons() {
  const toast = useToast();
  const [search, setSearch] = useState("");
  const [series, setSeries] = useState("all");
  const { data, isLoading } = useQuery({ queryKey: ["sermons"], queryFn: sermonsApi.list });

  const allSeries = useMemo(() => [...new Set(data?.map((s) => s.series) ?? [])], [data]);
  const filtered = useMemo(
    () =>
      data?.filter(
        (s) =>
          (series === "all" || s.series === series) &&
          (s.title.toLowerCase().includes(search.toLowerCase()) ||
            s.speaker.toLowerCase().includes(search.toLowerCase()))
      ) ?? [],
    [data, search, series]
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Sermons & Media"
        description="Message archive with series grouping, speakers, and searchable notes."
      />
      <Badge tone="primary">v1 preview</Badge>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search sermons or speakers…" className="pl-9" />
        </div>
        <Select value={series} onChange={(e) => setSeries(e.target.value)} className="sm:w-56">
          <option value="all">All series</option>
          {allSeries.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </Select>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading
          ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-52 rounded-2xl" />)
          : filtered.map((s, i) => (
              <motion.div key={s.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                <Card className="group overflow-hidden">
                  <div className="relative flex h-32 items-center justify-center bg-gradient-to-br from-primary/20 via-gold/10 to-sage/20">
                    <button
                      onClick={() => toast.info(`Playing "${s.title}"`)}
                      className="flex h-12 w-12 items-center justify-center rounded-full bg-card/90 text-primary shadow-soft transition-transform group-hover:scale-110"
                      aria-label={`Play ${s.title}`}
                    >
                      <Play className="h-5 w-5 fill-current" />
                    </button>
                    <span className="absolute right-2 top-2">
                      <Badge tone="default">
                        {s.mediaType === "video" ? <Video className="h-3 w-3" /> : <Mic2 className="h-3 w-3" />}
                        {s.mediaType}
                      </Badge>
                    </span>
                  </div>
                  <CardContent className="p-4">
                    <p className="text-xs font-medium text-primary">{s.series}</p>
                    <h3 className="mt-0.5 font-display text-base font-semibold">{s.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{s.speaker}</p>
                    <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
                      <span>{formatDate(s.date)}</span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {s.durationMin} min
                      </span>
                      <span>·</span>
                      <span>{s.scripture}</span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
      </div>
    </div>
  );
}
