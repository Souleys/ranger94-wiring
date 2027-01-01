import { isOwnerUser } from "./owner";
import { supabase } from "./supabase";

const DB_NAME = "ranger-reading-photos";
const STORE = "photos";

export type StoredPhoto = {
  id: string;
  readingId: string | null;
  targetId: string | null;
  blob: Blob;
  pending: boolean;
  path: string | null;
};

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: "id" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Could not open photo storage."));
  });
}

async function withStore<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const request = run(tx.objectStore(STORE));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Photo storage failed."));
  });
}

export async function savePhotoLocal(photo: Omit<StoredPhoto, "id" | "pending" | "path"> & { id?: string }): Promise<StoredPhoto> {
  const row: StoredPhoto = {
    id: photo.id || crypto.randomUUID(),
    readingId: photo.readingId,
    targetId: photo.targetId,
    blob: photo.blob,
    pending: true,
    path: null,
  };
  await withStore("readwrite", (store) => store.put(row));
  return row;
}

export async function loadPhotos(): Promise<StoredPhoto[]> {
  return (await withStore("readonly", (store) => store.getAll())) as StoredPhoto[];
}

export async function syncPhotos(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();
  const userId = data.session?.user.id;
  if (!userId || !isOwnerUser(userId) || !navigator.onLine) return null;
  const photos = await loadPhotos();
  try {
    for (const photo of photos.filter((row) => row.pending)) {
      const path = `${userId}/${photo.id}.jpg`;
      const { error } = await supabase.storage.from("reading-photos").upload(path, photo.blob, {
        upsert: true,
        contentType: photo.blob.type || "image/jpeg",
      });
      if (error) throw error;
      await withStore("readwrite", (store) => store.put({ ...photo, pending: false, path }));
    }
    return null;
  } catch (error) {
    return error instanceof Error ? error.message : "Photo sync failed.";
  }
}
