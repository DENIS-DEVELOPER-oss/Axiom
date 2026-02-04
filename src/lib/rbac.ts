export type Role = "ADMIN" | "ASESOR" | "CLIENTE"

export type Permission =
  | "users:read" | "users:write" | "users:delete"
  | "projects:read" | "projects:write" | "projects:delete"
  | "tasks:read" | "tasks:write" | "tasks:delete"
  | "payments:read" | "payments:write" | "payments:delete"
  | "documents:read" | "documents:write" | "documents:delete"
  | "courses:read" | "courses:write" | "courses:delete"
  | "articles:read" | "articles:write" | "articles:delete"
  | "dashboard:admin" | "dashboard:asesor" | "dashboard:cliente"

const rolePermissions: Record<Role, Permission[]> = {
  ADMIN: [
    "users:read", "users:write", "users:delete",
    "projects:read", "projects:write", "projects:delete",
    "tasks:read", "tasks:write", "tasks:delete",
    "payments:read", "payments:write", "payments:delete",
    "documents:read", "documents:write", "documents:delete",
    "courses:read", "courses:write", "courses:delete",
    "articles:read", "articles:write", "articles:delete",
    "dashboard:admin", "dashboard:asesor", "dashboard:cliente",
  ],
  ASESOR: [
    "projects:read", "projects:write",
    "tasks:read", "tasks:write",
    "payments:read",
    "documents:read", "documents:write",
    "courses:read", "courses:write",
    "articles:read", "articles:write",
    "dashboard:asesor",
  ],
  CLIENTE: [
    "projects:read",
    "tasks:read",
    "payments:read",
    "documents:read",
    "courses:read",
    "articles:read",
    "dashboard:cliente",
  ],
}

export function hasPermission(role: Role, permission: Permission): boolean {
  return rolePermissions[role]?.includes(permission) ?? false
}

export function getPermissions(role: Role): Permission[] {
  return rolePermissions[role] ?? []
}

export function getRoleRedirect(role: Role): string {
  switch (role) {
    case "ADMIN": return "/admin"
    case "ASESOR": return "/asesor"
    case "CLIENTE": return "/cliente"
    default: return "/cliente"
  }
}
