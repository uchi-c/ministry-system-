import { createContext, useContext, useMemo, useState } from "react";
import { users } from "@/data/seed";
import type { Role, User } from "@/types";

// Role → permission matrix. In a real deployment this maps to server-enforced
// RBAC; here it drives which UI a signed-in role can see & do. The demo exposes
// a role switcher so reviewers can feel the access model without multiple logins.
export type Permission =
  | "people:read"
  | "people:write"
  | "giving:read"
  | "giving:read_amounts" // see individual dollar amounts (privacy-sensitive)
  | "giving:write"
  | "events:write"
  | "settings:manage"
  | "comms:send";

const MATRIX: Record<Role, Permission[]> = {
  admin: [
    "people:read", "people:write", "giving:read", "giving:read_amounts",
    "giving:write", "events:write", "settings:manage", "comms:send",
  ],
  staff: [
    "people:read", "people:write", "giving:read", "giving:read_amounts",
    "giving:write", "events:write", "comms:send",
  ],
  leader: ["people:read", "people:write", "events:write", "giving:read"],
  volunteer: ["people:read"],
  board: ["people:read", "giving:read"], // aggregate giving only — no individual amounts
};

export const ROLE_LABELS: Record<Role, string> = {
  admin: "Administrator",
  staff: "Staff",
  leader: "Ministry Leader",
  volunteer: "Volunteer",
  board: "Board Member",
};

interface AuthCtx {
  user: User;
  can: (perm: Permission) => boolean;
  switchRole: (role: Role) => void;
  allUsers: User[];
}
const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User>(users[0]);

  const value = useMemo<AuthCtx>(
    () => ({
      user,
      allUsers: users,
      can: (perm) => MATRIX[user.role].includes(perm),
      switchRole: (role) => {
        const u = users.find((x) => x.role === role);
        if (u) setUser(u);
      },
    }),
    [user]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
