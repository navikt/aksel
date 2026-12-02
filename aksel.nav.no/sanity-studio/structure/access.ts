import type { CurrentUser } from "sanity";
import type { StructureBuilder } from "sanity/structure";

const ADMIN_ROLES = ["developer", "administrator"];

/**
 * Whether the current user is an administrator or developer. Used to gate
 * admin-only entries in the studio structure.
 */
export function isAdminOrDev(S: StructureBuilder) {
  return isAdminOrDevUser(S.context.currentUser);
}

export const isAdminOrDevUser = (user: CurrentUser | null | undefined) =>
  Boolean(user?.roles.some((role) => ADMIN_ROLES.includes(role.name)));
