export const OWNER_USER_ID = "617aedd2-0350-4ac6-8891-2279ed131f49";

export function isOwnerUser(userId: string | null | undefined): boolean {
  return userId === OWNER_USER_ID;
}
