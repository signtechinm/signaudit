import type { UserRole } from "@/lib/auth";

export const rolePermissions: Record<UserRole, string[]> = {
  SUPER_ADMIN: [
    "Full system access",
    "Manage users and passwords",
    "Manage finance, payroll, and reports",
    "Manage operations and documents",
  ],
  ADMIN: [
    "Manage users except ownership policy",
    "Manage clients, projects, tasks, and documents",
    "Manage invoices, payments, vendors, and reports",
  ],
  MANAGER: [
    "Manage clients, projects, tasks, and follow-ups",
    "Review documents and operational reports",
    "Track vendors and subscriptions",
  ],
  ACCOUNTANT: [
    "Manage invoices, payments, accounts, expenses, and salary",
    "View financial reports",
    "Export finance records",
  ],
  PROJECT_COORDINATOR: [
    "Manage project tasks and follow-ups",
    "Coordinate vendors and documents",
    "View project status and client work queues",
  ],
  STAFF: [
    "View assigned work",
    "Update tasks and follow-ups",
    "View relevant clients and projects",
  ],
  VIEWER: [
    "Read-only operational visibility",
    "View dashboards and registers",
    "No create or finance management permissions",
  ],
};

export function canManageUsers(role: string) {
  return role === "SUPER_ADMIN" || role === "ADMIN";
}

export function canManageFinance(role: string) {
  return role === "SUPER_ADMIN" || role === "ADMIN" || role === "ACCOUNTANT";
}
