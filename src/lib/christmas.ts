export interface ChristmasCountdown {
  isChristmasOrAfter: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  label: string;
  shortLabel: string;
  targetYear: number;
}

export function getChristmasCountdown(now: Date = new Date()): ChristmasCountdown {
  const year = now.getFullYear();
  const month = now.getMonth(); // 11 = December
  const day = now.getDate();

  // From Dec 25 through Dec 31, gifts are unlocked for Christmas week!
  if (month === 11 && day >= 25) {
    return {
      isChristmasOrAfter: true,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      label: day === 25 ? 'Merry Christmas Day' : 'Christmas Week — Gifts Unlocked',
      shortLabel: 'Unlocked',
      targetYear: year,
    };
  }

  const target = new Date(year, 11, 25, 0, 0, 0, 0);
  const diffMs = Math.max(0, target.getTime() - now.getTime());
  const totalSec = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;

  let shortLabel = '';
  if (days > 1) {
    shortLabel = `${days} days, ${hours}h left`;
  } else if (days === 1) {
    shortLabel = `1 day, ${hours}h left`;
  } else if (hours > 0) {
    shortLabel = `${hours}h ${minutes}m left`;
  } else {
    shortLabel = `${minutes}m ${seconds}s left`;
  }

  return {
    isChristmasOrAfter: false,
    days,
    hours,
    minutes,
    seconds,
    label: `Opens Dec 25 · ${shortLabel}`,
    shortLabel,
    targetYear: year,
  };
}

export function formatGiftDate(isoString: string): string {
  try {
    const d = new Date(isoString);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  } catch {
    return 'Dec 2026';
  }
}

export function getTreeShareUrl(treeId: string): string {
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('tree', treeId);
  return url.toString();
}

export function getTreeIdFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const id = params.get('tree');
  if (id && /^[a-zA-Z0-9_-]{3,64}$/.test(id)) {
    return id;
  }
  return null;
}

export function generateLocalId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 9);
  const time = Date.now().toString(36).slice(-4);
  return `${prefix}-${rand}${time}`;
}
