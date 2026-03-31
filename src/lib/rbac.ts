import { useSession } from "next-auth/react";

/**
 * Checks if the user has the required permission.
 * Can be used in both Client and Server contexts (with appropriate session fetching).
 */
export function hasPermission(session: any, permission: string): boolean {
  if (!session?.user) return false;
  
  const permissions: string[] = session.user.permissions || [];
  const role = session.user.role;

  // Admin has all permissions by default
  if (role === 'Admin') return true;

  return permissions.includes(permission);
}

/**
 * Hook for client-side permission checking
 */
export function usePermission(permission: string) {
  const { data: session } = useSession();
  return hasPermission(session, permission);
}
