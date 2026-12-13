import { PortalItem } from '../types/portal';

// Portal registry. The single source is data/Portals/portals.json at the repo root, read at
// runtime (like data/Toolkit/toolkit.json), so adding or retargeting a portal needs no rebuild.
// See docs/specs/realm-spec.md §4. Portals without `targetUrl` render as sealed placeholders.
export const PORTALS_JSON_URL = '../data/Portals/portals.json';

const isPortal = (value: unknown): value is PortalItem => {
  const p = value as Partial<PortalItem> | null;
  return Boolean(
    p &&
      typeof p.id === 'string' &&
      p.name &&
      typeof p.x === 'number' &&
      typeof p.yPercent === 'number' &&
      typeof p.width === 'number' &&
      typeof p.height === 'number' &&
      typeof p.shape === 'string' &&
      p.colors &&
      p.signpost,
  );
};

export async function loadPortals(url: string = PORTALS_JSON_URL): Promise<PortalItem[]> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as { portals?: unknown[] };
  const portals = (Array.isArray(data.portals) ? data.portals : []).filter(isPortal);
  if (!portals.length) throw new Error('No portals in registry');
  return portals.sort((a, b) => a.x - b.x);
}

/** External portals (another repo's site) open by absolute URL; realms use paths relative to portals/. */
export const isExternalPortal = (portal: PortalItem): boolean => /^https?:\/\//i.test(portal.targetUrl || '');
