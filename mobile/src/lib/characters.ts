import { useEffect, useSyncExternalStore } from 'react';
import { supabase } from './supabase';

/**
 * My Character: a saved set of 1–5 photos of one person (Higgsfield's Soul ID,
 * without training). The photos are already in the private inputs bucket, so a
 * generation reuses them by path instead of uploading them again.
 */
export type CharacterPhoto = { path: string; url: string };
export type Character = { id: string; name: string; photos: CharacterPhoto[] };

export const MAX_CHARACTER_PHOTOS = 5;

// Signed display URL → storage path, so api.ts can skip the upload for these photos.
const storedPaths = new Map<string, string>();
export const storedInputPath = (uri: string) => storedPaths.get(uri);

// One shared list for every screen (Profile, Create, app screens).
let state: { characters: Character[]; loading: boolean; loaded: boolean } = {
  characters: [],
  loading: false,
  loaded: false,
};
const listeners = new Set<() => void>();
const set = (next: Partial<typeof state>) => {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
};

export async function reloadCharacters(): Promise<void> {
  set({ loading: true });
  try {
    const { data, error } = await supabase
      .from('characters')
      .select('id, name, photo_paths')
      .order('created_at', { ascending: true });
    if (error) throw error;
    const rows = (data ?? []) as { id: string; name: string; photo_paths: string[] }[];
    const paths = rows.flatMap((r) => r.photo_paths);
    const urls = new Map<string, string>();
    if (paths.length) {
      const { data: signed } = await supabase.storage.from('inputs').createSignedUrls(paths, 60 * 60 * 6);
      for (const s of signed ?? []) if (s.signedUrl && s.path) urls.set(s.path, s.signedUrl);
    }
    const characters = rows.map((r) => ({
      id: r.id,
      name: r.name,
      photos: r.photo_paths
        .filter((p) => urls.has(p))
        .map((p) => {
          const url = urls.get(p)!;
          storedPaths.set(url, p);
          return { path: p, url };
        }),
    }));
    set({ characters, loaded: true });
  } catch (e) {
    console.warn('characters failed to load', e);
    set({ loaded: true });
  } finally {
    set({ loading: false });
  }
}

/** The user's characters, loaded once and shared; refreshes after changes. */
export function useCharacters() {
  const snapshot = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
  );
  useEffect(() => {
    if (!state.loaded && !state.loading) void reloadCharacters();
  }, []);
  return snapshot;
}

/** Uploads the photos to inputs/<user>/characters/ and saves the character. */
export async function createCharacter(name: string, localUris: string[]): Promise<void> {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error('Not signed in');
  const folder = `${auth.user.id}/characters/${Date.now()}`;
  const paths = await Promise.all(
    localUris.slice(0, MAX_CHARACTER_PHOTOS).map(async (uri, i) => {
      const body = await (await fetch(uri)).arrayBuffer();
      const path = `${folder}/${i + 1}.jpg`;
      const { error } = await supabase.storage.from('inputs').upload(path, body, { contentType: 'image/jpeg' });
      if (error) throw error;
      return path;
    }),
  );
  const { error } = await supabase.from('characters').insert({ user_id: auth.user.id, name: name.trim(), photo_paths: paths });
  if (error) {
    await supabase.storage.from('inputs').remove(paths);
    throw error.message.includes('too_many_characters') ? Object.assign(new Error(error.message), { code: 'too_many' }) : error;
  }
  await reloadCharacters();
}

/** Deletes the character and its photos. */
export async function deleteCharacter(character: Character): Promise<void> {
  const { error } = await supabase.from('characters').delete().eq('id', character.id);
  if (error) throw error;
  await supabase.storage.from('inputs').remove(character.photos.map((p) => p.path));
  await reloadCharacters();
}

/** Forget the cached list on sign-out, so the next account starts clean. */
supabase.auth.onAuthStateChange((event) => {
  if (event !== 'SIGNED_OUT') return;
  storedPaths.clear();
  set({ characters: [], loaded: false, loading: false });
});
