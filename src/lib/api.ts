import { DEFAULT_ORNAMENTS, GiftItem, OrnamentPlacement, TreeData } from '../types';
import { generateLocalId } from './christmas';

const KEYS = {
  myTreeId: 'everglow_my_tree_id',
  savedTrees: 'everglow_saved_trees',
  editKeys: 'everglow_edit_keys',
  cachePrefix: 'everglow_tree_',
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function getMyTreeId(): string | null {
  return localStorage.getItem(KEYS.myTreeId);
}

export function setMyTreeId(id: string): void {
  localStorage.setItem(KEYS.myTreeId, id);
  const saved = getSavedTreeList();
  if (!saved.includes(id)) {
    writeJson(KEYS.savedTrees, [id, ...saved].slice(0, 12));
  }
}

export function getSavedTreeList(): string[] {
  return readJson<string[]>(KEYS.savedTrees, []);
}

export function getEditKey(treeId: string): string | null {
  const map = readJson<Record<string, string>>(KEYS.editKeys, {});
  return map[treeId] || null;
}

export function setEditKey(treeId: string, editKey: string): void {
  const map = readJson<Record<string, string>>(KEYS.editKeys, {});
  map[treeId] = editKey;
  writeJson(KEYS.editKeys, map);
}

export function isTreeOwner(treeId: string): boolean {
  return Boolean(getEditKey(treeId)) || getMyTreeId() === treeId;
}

export function cacheTree(tree: TreeData): void {
  writeJson(`${KEYS.cachePrefix}${tree.id}`, tree);
}

export function getCachedTree(treeId: string): TreeData | null {
  return readJson<TreeData | null>(`${KEYS.cachePrefix}${treeId}`, null);
}

export function createStarterTree(ownerName = ''): TreeData {
  const cleanName = ownerName.trim();
  const now = new Date().toISOString();
  return {
    id: generateLocalId('everglow'),
    ownerName: cleanName,
    title: cleanName ? `${cleanName}'s Christmas Tree` : 'My Christmas Tree',
    species: 'nordic-pine',
    topper: 'gold-star',
    lightColorway: 'warm-gold',
    lightPattern: 'twinkle',
    garland: 'gold-beads',
    ornaments: DEFAULT_ORNAMENTS.map((o) => ({ ...o })),
    gifts: [],
    createdAt: now,
    updatedAt: now,
  };
}

export async function fetchTree(treeId: string): Promise<TreeData | null> {
  try {
    const res = await fetch(`/api/trees/${encodeURIComponent(treeId)}`);
    if (res.ok) {
      const data = (await res.json()) as TreeData;
      cacheTree(data);
      return data;
    }
    if (res.status === 404) {
      return getCachedTree(treeId);
    }
  } catch {
    // Fallback to cached copy if offline
  }
  return getCachedTree(treeId);
}

export async function createTree(payload: {
  ownerName: string;
  species?: TreeData['species'];
  topper?: TreeData['topper'];
  lightColorway?: TreeData['lightColorway'];
  lightPattern?: TreeData['lightPattern'];
  garland?: TreeData['garland'];
  ornaments?: OrnamentPlacement[];
}): Promise<TreeData> {
  const ownerName = payload.ownerName.trim() || 'Friend';
  const starter = {
    ownerName,
    title: `${ownerName}'s Christmas Tree`,
    species: payload.species ?? 'nordic-pine',
    topper: payload.topper ?? 'gold-star',
    lightColorway: payload.lightColorway ?? 'warm-gold',
    lightPattern: payload.lightPattern ?? 'twinkle',
    garland: payload.garland ?? 'gold-beads',
    ornaments: payload.ornaments ?? DEFAULT_ORNAMENTS.map((o) => ({ ...o })),
  };

  try {
    const res = await fetch('/api/trees', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(starter),
    });
    if (res.ok) {
      const { tree, editKey } = (await res.json()) as { tree: TreeData; editKey: string };
      setEditKey(tree.id, editKey);
      setMyTreeId(tree.id);
      cacheTree(tree);
      return tree;
    }
  } catch {
    // Local fallback
  }

  const now = new Date().toISOString();
  const localTree: TreeData = {
    id: generateLocalId(ownerName.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 10) || 'tree'),
    ...starter,
    gifts: [],
    createdAt: now,
    updatedAt: now,
  };
  setEditKey(localTree.id, generateLocalId('key'));
  setMyTreeId(localTree.id);
  cacheTree(localTree);
  return localTree;
}

export async function updateTree(tree: TreeData): Promise<TreeData> {
  cacheTree(tree);
  const editKey = getEditKey(tree.id);
  if (!editKey) return tree;

  try {
    const res = await fetch(`/api/trees/${encodeURIComponent(tree.id)}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'x-edit-key': editKey,
      },
      body: JSON.stringify({
        ownerName: tree.ownerName,
        title: tree.title,
        species: tree.species,
        topper: tree.topper,
        lightColorway: tree.lightColorway,
        lightPattern: tree.lightPattern,
        garland: tree.garland,
        ornaments: tree.ornaments,
      }),
    });
    if (res.ok) {
      const updated = (await res.json()) as TreeData;
      cacheTree(updated);
      return updated;
    }
  } catch {
    // Keep cached state seamlessly
  }
  return tree;
}

export async function addGiftToTree(
  treeId: string,
  giftInput: Omit<GiftItem, 'id' | 'createdAt' | 'openedAt'>
): Promise<{ gift: GiftItem; tree: TreeData }> {
  try {
    const res = await fetch(`/api/trees/${encodeURIComponent(treeId)}/gifts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(giftInput),
    });
    if (res.ok) {
      const data = (await res.json()) as { gift: GiftItem; tree: TreeData };
      cacheTree(data.tree);
      return data;
    }
  } catch {
    // Local fallback
  }

  const cached = getCachedTree(treeId) || createStarterTree('Friend');
  const gift: GiftItem = {
    ...giftInput,
    id: generateLocalId('gift'),
    createdAt: new Date().toISOString(),
    openedAt: null,
  };
  const updated: TreeData = {
    ...cached,
    gifts: [...cached.gifts, gift],
    updatedAt: new Date().toISOString(),
  };
  cacheTree(updated);
  return { gift, tree: updated };
}

export async function markGiftOpened(treeId: string, giftId: string): Promise<TreeData | null> {
  const editKey = getEditKey(treeId);
  try {
    const res = await fetch(
      `/api/trees/${encodeURIComponent(treeId)}/gifts/${encodeURIComponent(giftId)}/open`,
      {
        method: 'POST',
        headers: editKey ? { 'x-edit-key': editKey } : {},
      }
    );
    if (res.ok) {
      const data = (await res.json()) as { gift: GiftItem; tree: TreeData };
      cacheTree(data.tree);
      return data.tree;
    }
  } catch {
    // Local fallback
  }

  const cached = getCachedTree(treeId);
  if (!cached) return null;
  const updated: TreeData = {
    ...cached,
    gifts: cached.gifts.map((g) =>
      g.id === giftId ? { ...g, openedAt: g.openedAt || new Date().toISOString() } : g
    ),
  };
  cacheTree(updated);
  return updated;
}

export async function removeGiftFromTree(treeId: string, giftId: string): Promise<TreeData | null> {
  const editKey = getEditKey(treeId);
  try {
    const res = await fetch(
      `/api/trees/${encodeURIComponent(treeId)}/gifts/${encodeURIComponent(giftId)}`,
      {
        method: 'DELETE',
        headers: editKey ? { 'x-edit-key': editKey } : {},
      }
    );
    if (res.ok) {
      const updated = (await res.json()) as TreeData;
      cacheTree(updated);
      return updated;
    }
  } catch {
    // Local fallback
  }

  const cached = getCachedTree(treeId);
  if (!cached) return null;
  const updated: TreeData = {
    ...cached,
    gifts: cached.gifts.filter((g) => g.id !== giftId),
  };
  cacheTree(updated);
  return updated;
}

export function getSavedTreesSummary(): { id: string; ownerName: string; giftCount: number }[] {
  return getSavedTreeList()
    .map((id) => {
      const t = getCachedTree(id);
      if (!t) return null;
      return { id: t.id, ownerName: t.ownerName || 'My Tree', giftCount: t.gifts.length };
    })
    .filter((item): item is { id: string; ownerName: string; giftCount: number } => item !== null);
}
