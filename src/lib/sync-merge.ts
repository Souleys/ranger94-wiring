export type SyncRow = {
  client_id: string;
  pending: boolean;
  deleted: boolean;
  updated_at: string;
};

export function shouldKeepLocalPending(local: SyncRow | undefined, remoteUpdatedAt: string | null): boolean {
  if (!local?.pending || local.deleted) return false;
  if (!remoteUpdatedAt) return true;
  return local.updated_at > remoteUpdatedAt;
}

export function mergeAfterUpload<T extends SyncRow>(localRows: T[], remoteRows: T[]): T[] {
  const remoteById = new Map(remoteRows.map((row) => [row.client_id, row]));
  const merged: T[] = [];
  const seen = new Set<string>();

  for (const local of localRows) {
    seen.add(local.client_id);
    const remote = remoteById.get(local.client_id);
    if (local.deleted && local.pending) {
      merged.push(local);
      continue;
    }
    if (shouldKeepLocalPending(local, remote?.updated_at ?? null)) {
      merged.push(local);
      continue;
    }
    if (remote) {
      merged.push({ ...remote, pending: false, deleted: false });
      continue;
    }
    if (!local.pending) continue;
    merged.push(local);
  }

  for (const remote of remoteRows) {
    if (seen.has(remote.client_id)) continue;
    merged.push({ ...remote, pending: false, deleted: false });
  }

  return merged;
}
