import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Gift, Palette, Share2, TreePine } from 'lucide-react';
import {
  DEFAULT_ORNAMENTS,
  GiftItem,
  ORNAMENT_CATALOG,
  OrnamentPlacement,
  OrnamentType,
  TreeData,
  TreeSpecies,
} from './types';
import {
  addGiftToTree,
  createStarterTree,
  createTree,
  fetchTree,
  getCachedTree,
  getMyTreeId,
  isTreeOwner,
  markGiftOpened,
  removeGiftFromTree,
  updateTree,
} from './lib/api';
import { HOLIDAY_TRACKS, holidayAudio } from './lib/audio';
import {
  generateLocalId,
  getChristmasCountdown,
  getTreeIdFromUrl,
} from './lib/christmas';
import ChristmasTree from './components/ChristmasTree';
import DecorateDrawer from './components/DecorateDrawer';
import GiftComposerModal from './components/GiftComposerModal';
import GiftOpenModal from './components/GiftOpenModal';
import GiftsShelf from './components/GiftsShelf';
import MusicBar from './components/MusicBar';
import ShareModal from './components/ShareModal';
import SnowCanvas from './components/SnowCanvas';
import CreateTreeModal from './components/CreateTreeModal';

const HEARTH_BG = '/src/assets/images/holiday_hearth_bg_1798002357554.jpg';

type ActiveView = 'home' | 'decorate' | 'gifts';

export default function App() {
  const [tree, setTree] = useState<TreeData>(() => createStarterTree(''));
  const [loading, setLoading] = useState(true);
  const [notFoundId, setNotFoundId] = useState<string | null>(null);
  const [isOwner, setIsOwner] = useState(true);
  const [friendPreview, setFriendPreview] = useState(false);

  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [selectedOrnament, setSelectedOrnament] = useState<OrnamentType>('bauble-crimson');
  const [removeMode, setRemoveMode] = useState(false);

  const [showShare, setShowShare] = useState(false);
  const [showGiftComposer, setShowGiftComposer] = useState(false);
  const [showCreateTree, setShowCreateTree] = useState(false);
  const [selectedGift, setSelectedGift] = useState<GiftItem | null>(null);
  const [recentGiftId, setRecentGiftId] = useState<string | null>(null);
  const [shakingGiftId, setShakingGiftId] = useState<string | null>(null);
  const [burstKey, setBurstKey] = useState(0);

  // Onboarding inline name editor when user hasn't created their own saved tree yet
  const [needsNaming, setNeedsNaming] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [savingName, setSavingName] = useState(false);

  // Audio & atmosphere state
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const [volume, setVolume] = useState(0.42);
  const [snowEnabled, setSnowEnabled] = useState(true);
  const [bgError, setBgError] = useState(false);

  // Live countdown to Christmas Day
  const [countdown, setCountdown] = useState(() => getChristmasCountdown());

  // Subtle inline toast notification
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const saveTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  // Update countdown every 30s
  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(getChristmasCountdown());
    }, 30000);
    return () => window.clearInterval(id);
  }, []);

  // Load tree from URL (?tree=id) or restore user's own saved tree
  useEffect(() => {
    let active = true;
    async function init() {
      const urlTreeId = getTreeIdFromUrl();
      if (urlTreeId) {
        const fetched = await fetchTree(urlTreeId);
        if (!active) return;
        if (fetched) {
          setTree(fetched);
          setIsOwner(isTreeOwner(fetched.id));
          setNeedsNaming(false);
          setNotFoundId(null);
        } else {
          setNotFoundId(urlTreeId);
        }
        setLoading(false);
        return;
      }

      const myId = getMyTreeId();
      if (myId) {
        const mine = await fetchTree(myId);
        if (!active) return;
        if (mine) {
          setTree(mine);
          setIsOwner(true);
          setNeedsNaming(!mine.ownerName.trim());
          setLoading(false);
          return;
        }
      }

      // First visit: show a beautiful glowing starter tree with inline name prompt
      setTree(createStarterTree(''));
      setIsOwner(true);
      setNeedsNaming(true);
      setLoading(false);
    }
    init();
    return () => {
      active = false;
    };
  }, []);

  // Debounced auto-save when owner customizes their saved tree
  const persistTreeChange = useCallback(
    (next: TreeData) => {
      setTree(next);
      if (needsNaming || !isOwner) return;
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = window.setTimeout(() => {
        updateTree(next).catch(() => {
          // Cached locally as fallback
        });
      }, 450);
    },
    [isOwner, needsNaming]
  );

  // Stop music cleanly on unmount
  useEffect(() => {
    return () => {
      holidayAudio.stopMusic();
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const effectiveIsOwner = isOwner && !friendPreview;
  const hasSavedPersonalTree = useMemo(() => Boolean(getMyTreeId()), [tree.id, needsNaming]);

  const handleTogglePlay = () => {
    if (musicPlaying) {
      holidayAudio.stopMusic();
      setMusicPlaying(false);
    } else {
      holidayAudio.startMusic(trackIndex);
      setMusicPlaying(true);
    }
  };

  const handleNextTrack = () => {
    const nextIdx = (trackIndex + 1) % HOLIDAY_TRACKS.length;
    setTrackIndex(nextIdx);
    holidayAudio.startMusic(nextIdx);
    setMusicPlaying(true);
  };

  const handleVolumeChange = (val: number) => {
    setVolume(val);
    holidayAudio.setVolume(val);
  };

  const ensurePersonalTreeSaved = async (ownerName: string, species?: TreeSpecies) => {
    const created = await createTree({
      ownerName,
      species: species ?? tree.species,
      topper: tree.topper,
      lightColorway: tree.lightColorway,
      lightPattern: tree.lightPattern,
      garland: tree.garland,
      ornaments: tree.ornaments,
    });
    const url = new URL(window.location.href);
    url.searchParams.set('tree', created.id);
    window.history.replaceState({}, '', url.toString());
    setTree(created);
    setIsOwner(true);
    setFriendPreview(false);
    setNeedsNaming(false);
    setNotFoundId(null);
    return created;
  };

  const handleInlineNameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameDraft.trim();
    if (!cleaned || savingName) return;
    setSavingName(true);
    try {
      await ensurePersonalTreeSaved(cleaned);
      holidayAudio.playGiftDrop();
      setBurstKey((k) => k + 1);
      showToast(`Welcome, ${cleaned}. Your tree is ready to decorate and share.`);
    } finally {
      setSavingName(false);
    }
  };

  const handleCreateNewTree = async (name: string, species: TreeSpecies) => {
    const created = await createTree({
      ownerName: name,
      species,
      topper: 'gold-star',
      lightColorway: 'warm-gold',
      lightPattern: 'twinkle',
      garland: 'gold-beads',
      ornaments: DEFAULT_ORNAMENTS.map((o) => ({ ...o })),
    });
    const url = new URL(window.location.href);
    url.searchParams.set('tree', created.id);
    window.history.replaceState({}, '', url.toString());
    setTree(created);
    setIsOwner(true);
    setFriendPreview(false);
    setNeedsNaming(false);
    setNotFoundId(null);
    setShowCreateTree(false);
    setShowGiftComposer(false);
    setSelectedGift(null);
    setActiveView('decorate');
    holidayAudio.playGiftDrop();
    setBurstKey((k) => k + 1);
    showToast(`${name}'s Christmas tree is live. Decorate it and share your link.`);
  };

  const handleReturnToMyTree = async () => {
    const myId = getMyTreeId();
    if (!myId) {
      setShowCreateTree(true);
      return;
    }
    const mine = getCachedTree(myId) || (await fetchTree(myId));
    if (mine) {
      const url = new URL(window.location.href);
      url.searchParams.set('tree', mine.id);
      window.history.replaceState({}, '', url.toString());
      setTree(mine);
      setIsOwner(true);
      setFriendPreview(false);
      setNeedsNaming(false);
      setNotFoundId(null);
      setActiveView('home');
    } else {
      setShowCreateTree(true);
    }
  };

  const handleUpdateTree = (patch: Partial<TreeData>) => {
    if (patch.lightColorway && patch.lightColorway !== tree.lightColorway) {
      holidayAudio.playLightSwitch();
    } else if (
      (patch.topper && patch.topper !== tree.topper) ||
      (patch.garland && patch.garland !== tree.garland) ||
      (patch.species && patch.species !== tree.species)
    ) {
      holidayAudio.playOrnamentChime();
    }
    persistTreeChange({ ...tree, ...patch });
  };

  const handlePlaceOrnament = (x: number, y: number) => {
    if (!effectiveIsOwner) return;
    if (tree.ornaments.length >= 60) {
      showToast('Your tree holds up to 60 ornaments.');
      return;
    }
    const nextOrnament: OrnamentPlacement = {
      id: generateLocalId('orn'),
      type: selectedOrnament,
      x: Math.round(x * 10) / 10,
      y: Math.round(y * 10) / 10,
      scale: 0.9 + Math.round(Math.random() * 24) / 100,
      rotation: Math.round((Math.random() - 0.5) * 18),
    };
    holidayAudio.playOrnamentChime();
    persistTreeChange({ ...tree, ornaments: [...tree.ornaments, nextOrnament] });
  };

  const handleMoveOrnament = (id: string, x: number, y: number) => {
    if (!effectiveIsOwner) return;
    persistTreeChange({
      ...tree,
      ornaments: tree.ornaments.map((o) =>
        o.id === id ? { ...o, x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 } : o
      ),
    });
  };

  const handleRemoveOrnament = (id: string) => {
    if (!effectiveIsOwner) return;
    persistTreeChange({
      ...tree,
      ornaments: tree.ornaments.filter((o) => o.id !== id),
    });
  };

  const handleAutoDecorate = () => {
    const spots: [number, number][] = [
      [50, 24],
      [43, 32],
      [57, 32],
      [49, 39],
      [37, 43],
      [62, 44],
      [45, 50],
      [55, 51],
      [32, 56],
      [68, 56],
      [41, 61],
      [52, 62],
      [62, 64],
      [27, 69],
      [36, 71],
      [46, 72],
      [57, 72],
      [68, 71],
      [74, 68],
    ];
    const generated: OrnamentPlacement[] = spots.map(([x, y], i) => {
      const cat = ORNAMENT_CATALOG[(i * 3 + Math.floor(Math.random() * 4)) % ORNAMENT_CATALOG.length];
      return {
        id: generateLocalId(`auto-${i}`),
        type: cat.id,
        x,
        y,
        scale: 0.92 + (i % 3) * 0.08,
        rotation: ((i * 7) % 19) - 9,
      };
    });
    holidayAudio.playGiftDrop();
    setBurstKey((k) => k + 1);
    persistTreeChange({ ...tree, ornaments: generated });
    showToast('Fresh ornaments hung across your tree.');
  };

  const handleClearOrnaments = () => {
    persistTreeChange({ ...tree, ornaments: [] });
    showToast('Ornaments cleared.');
  };

  const handleOpenGiftComposer = async () => {
    if (needsNaming && effectiveIsOwner) {
      showToast('Enter your name first to save your tree.');
      return;
    }
    setShowGiftComposer(true);
  };

  const handleGiftSubmit = async (
    giftInput: Omit<GiftItem, 'id' | 'createdAt' | 'openedAt'>
  ) => {
    let targetTreeId = tree.id;
    if (needsNaming) {
      const created = await ensurePersonalTreeSaved(tree.ownerName || 'Friend');
      targetTreeId = created.id;
    }
    const { gift, tree: updated } = await addGiftToTree(targetTreeId, giftInput);
    setTree(updated);
    setRecentGiftId(gift.id);
    window.setTimeout(() => setRecentGiftId(null), 1600);
    holidayAudio.playGiftDrop();
    setBurstKey((k) => k + 1);
  };

  const handleGiftClick = (gift: GiftItem) => {
    setShakingGiftId(gift.id);
    holidayAudio.playGiftShake();
    window.setTimeout(() => setShakingGiftId(null), 550);
    setSelectedGift(gift);
  };

  const handleUnwrapGift = async (giftId: string) => {
    holidayAudio.playGiftUnwrap();
    setBurstKey((k) => k + 1);
    const updated = await markGiftOpened(tree.id, giftId);
    if (updated) {
      setTree(updated);
      const found = updated.gifts.find((g) => g.id === giftId);
      if (found) setSelectedGift(found);
    }
  };

  const handleDeleteGift = async (giftId: string) => {
    const updated = await removeGiftFromTree(tree.id, giftId);
    if (updated) {
      setTree(updated);
      setSelectedGift(null);
      showToast('Gift removed from under your tree.');
    }
  };

  const handleOpenShare = async () => {
    if (needsNaming) {
      const fallbackName = nameDraft.trim();
      if (!fallbackName) {
        showToast('Enter your name first so your share link has your tree ready.');
        const input = document.getElementById('hero-name-input');
        input?.focus();
        return;
      }
      await ensurePersonalTreeSaved(fallbackName);
    }
    setShowShare(true);
  };

  const displayOwnerName = tree.ownerName.trim() || 'Holiday';
  const sealedGifts = tree.gifts.filter((g) => !g.openedAt).length;

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#0B1914] text-[#F5EFE2]">
      {/* Cozy midnight cabin backdrop with arched snowy window & fireplace */}
      <div className="fixed inset-0 z-0 overflow-hidden">
        {!bgError && (
          <img
            src={HEARTH_BG}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            onError={() => setBgError(true)}
            className="h-full w-full object-cover object-center opacity-70"
          />
        )}
        {/* Measured dark evergreen contrast scrim keeping left window & right fireplace visible */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#07120E]/82 via-[#0A1914]/56 to-[#060E0B]/88"
        />
        {/* Warm flickering fireplace ambient glow from right edge */}
        <div
          aria-hidden="true"
          className="anim-hearth pointer-events-none absolute right-[-6%] bottom-[8%] h-[420px] w-[420px] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(242,148,58,0.42) 0%, rgba(201,94,38,0.14) 45%, rgba(0,0,0,0) 72%)',
          }}
        />
      </div>

      {/* Drifting snow + gold sparkle burst overlay */}
      <SnowCanvas burstKey={burstKey} snowEnabled={snowEnabled} />

      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="relative z-40 border-b border-[#F5EFE2]/10 bg-[#08130F]/68 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
          {/* Zone 1: Single wordmark */}
          <button
            type="button"
            onClick={() => setActiveView('home')}
            className="font-display text-xl font-semibold tracking-tight text-[#FFF8EA] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2B45A] rounded"
          >
            Everglow
          </button>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="Primary"
            className="flex items-center gap-5 overflow-x-auto text-sm font-medium sm:gap-7"
          >
            <button
              type="button"
              onClick={() => setActiveView('home')}
              className={`whitespace-nowrap shrink-0 border-b-2 py-1 transition-colors ${
                activeView === 'home'
                  ? 'border-[#E2B45A] text-[#FFF8EA]'
                  : 'border-transparent text-[#E8DEC8]/75 hover:text-[#FFF8EA]'
              }`}
            >
              {effectiveIsOwner ? 'My Tree' : 'Tree'}
            </button>
            {effectiveIsOwner && (
              <button
                type="button"
                onClick={() => setActiveView('decorate')}
                className={`whitespace-nowrap shrink-0 border-b-2 py-1 transition-colors ${
                  activeView === 'decorate'
                    ? 'border-[#E2B45A] text-[#FFF8EA]'
                    : 'border-transparent text-[#E8DEC8]/75 hover:text-[#FFF8EA]'
                }`}
              >
                Decorate
              </button>
            )}
            <button
              type="button"
              onClick={() => setActiveView('gifts')}
              className={`whitespace-nowrap shrink-0 border-b-2 py-1 transition-colors ${
                activeView === 'gifts'
                  ? 'border-[#E2B45A] text-[#FFF8EA]'
                  : 'border-transparent text-[#E8DEC8]/75 hover:text-[#FFF8EA]'
              }`}
            >
              Gifts
              {tree.gifts.length > 0 && (
                <span className="ml-1.5 text-xs text-[#E2B45A] tabular-nums">
                  {tree.gifts.length}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() =>
                !effectiveIsOwner && hasSavedPersonalTree && !friendPreview
                  ? handleReturnToMyTree()
                  : setShowCreateTree(true)
              }
              className="hidden whitespace-nowrap shrink-0 border-b-2 border-transparent py-1 text-[#E8DEC8]/75 transition-colors hover:text-[#FFF8EA] sm:inline-block"
            >
              {!effectiveIsOwner && hasSavedPersonalTree && !friendPreview ? 'My Tree' : 'New Tree'}
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            {effectiveIsOwner ? (
              <button
                type="button"
                onClick={handleOpenShare}
                className="inline-flex items-center gap-2 rounded-lg bg-[#E2B45A] px-4 py-2 text-xs font-semibold text-[#17120A] whitespace-nowrap shrink-0 transition-colors hover:bg-[#ECC473] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFF0C4]"
              >
                <Share2 className="h-3.5 w-3.5" />
                Share Link
              </button>
            ) : (
              <button
                type="button"
                onClick={handleOpenGiftComposer}
                className="inline-flex items-center gap-2 rounded-lg bg-[#C23B3B] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#D44747] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B0B0]"
              >
                <Gift className="h-3.5 w-3.5" />
                Leave a Gift
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Friend Preview banner when owner previews how friends see their link */}
      {friendPreview && (
        <div className="relative z-30 border-b border-[#E2B45A]/25 bg-[#1B332A]/92 px-4 py-2 text-center text-xs text-[#F5E8C8]">
          Previewing how friends see your tree link.
          <button
            type="button"
            onClick={() => setFriendPreview(false)}
            className="ml-3 font-semibold text-[#F2D28B] underline underline-offset-2 hover:text-white"
          >
            Back to Owner View
          </button>
        </div>
      )}

      {/* Main Content */}
      <main className="relative z-20 mx-auto max-w-6xl px-4 pt-6 pb-16 sm:px-6">
        {loading ? (
          <div className="flex min-h-[60vh] items-center justify-center">
            <p className="font-display text-lg text-[#E8DEC8]/80">Lighting the candles...</p>
          </div>
        ) : notFoundId ? (
          <div className="mx-auto mt-16 max-w-md rounded-2xl border border-[#F5EFE2]/14 bg-[#0F221C]/88 p-8 text-center backdrop-blur-md">
            <h1 className="font-display text-2xl font-semibold text-[#FFF8EA]">
              We couldn&apos;t find that tree
            </h1>
            <p className="mt-2 text-sm text-[#E8DEC8]/75">
              That link may have expired or been mistyped. You can start your own Christmas tree and
              share your new link in seconds.
            </p>
            <button
              type="button"
              onClick={() => setShowCreateTree(true)}
              className="mt-6 rounded-xl bg-[#E2B45A] px-5 py-2.5 text-sm font-semibold text-[#17120A] transition-colors hover:bg-[#ECC473]"
            >
              Create My Christmas Tree
            </button>
          </div>
        ) : activeView === 'gifts' ? (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => setActiveView('home')}
                className="inline-flex items-center gap-2 text-sm text-[#E8DEC8]/80 transition-colors hover:text-[#FFF8EA]"
              >
                <TreePine className="h-4 w-4 text-[#E2B45A]" />
                Back to {displayOwnerName}&apos;s Tree
              </button>
              <MusicBar
                isPlaying={musicPlaying}
                trackIndex={trackIndex}
                volume={volume}
                snowEnabled={snowEnabled}
                onTogglePlay={handleTogglePlay}
                onNextTrack={handleNextTrack}
                onVolumeChange={handleVolumeChange}
                onToggleSnow={() => setSnowEnabled((s) => !s)}
              />
            </div>
            <GiftsShelf
              gifts={tree.gifts}
              ownerName={displayOwnerName}
              isOwner={effectiveIsOwner}
              countdown={countdown}
              onSelectGift={handleGiftClick}
              onLeaveGift={handleOpenGiftComposer}
            />
          </div>
        ) : (
          <div
            className={`grid items-start gap-8 ${
              activeView === 'decorate' && effectiveIsOwner
                ? 'lg:grid-cols-[1fr_360px]'
                : 'lg:grid-cols-[360px_1fr]'
            }`}
          >
            {/* Left Info / Name / Countdown Column (Home View) */}
            {activeView !== 'decorate' && (
              <section className="order-2 flex flex-col justify-center space-y-6 lg:order-1 lg:pt-10">
                <div>
                  <h1 className="font-display text-[clamp(2.15rem,4vw,3.35rem)] leading-[1.08] font-semibold tracking-tight text-[#FFF8EA] [text-wrap:balance]">
                    {needsNaming
                      ? 'Your Christmas tree is ready'
                      : `${displayOwnerName}'s Christmas Tree`}
                  </h1>

                  {/* Unboxed quiet metadata row */}
                  <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[#E8DEC8]/78 tabular-nums">
                    <span>{countdown.label}</span>
                    <span aria-hidden="true" className="text-[#E8DEC8]/35">
                      ·
                    </span>
                    <span>{tree.ornaments.length} ornaments</span>
                    <span aria-hidden="true" className="text-[#E8DEC8]/35">
                      ·
                    </span>
                    <span>
                      {tree.gifts.length} {tree.gifts.length === 1 ? 'gift' : 'gifts'}
                      {sealedGifts > 0 && effectiveIsOwner ? ` (${sealedGifts} sealed)` : ''}
                    </span>
                  </div>

                  <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[#E8DEC8]/82">
                    {effectiveIsOwner
                      ? 'Hang custom ornaments, choose twinkling lights, and share your link. Friends will write holiday messages and wrap presents to place beneath your tree until Christmas Day.'
                      : `Write your name and a warm holiday note for ${displayOwnerName}, then customize a wrapped gift with shape, color, pattern, and ribbon to place right under their tree.`}
                  </p>
                </div>

                {/* Inline First-Time Naming Form (no blocking arrival popup) */}
                {needsNaming && effectiveIsOwner ? (
                  <form
                    onSubmit={handleInlineNameSubmit}
                    className="rounded-2xl border border-[#E2B45A]/30 bg-[#0F221C]/88 p-5 shadow-xl backdrop-blur-md"
                  >
                    <label
                      htmlFor="hero-name-input"
                      className="block text-sm font-medium text-[#FFF8EA]"
                    >
                      Set your name to claim this tree
                    </label>
                    <div className="mt-2.5 flex flex-col gap-2.5 sm:flex-row">
                      <input
                        id="hero-name-input"
                        type="text"
                        maxLength={40}
                        value={nameDraft}
                        onChange={(e) => setNameDraft(e.target.value)}
                        placeholder="Your name (e.g., Maya)"
                        className="flex-1 rounded-xl border border-[#F5EFE2]/18 bg-[#0B1914]/85 px-4 py-2.5 text-sm text-[#FFF8EA] placeholder:text-[#E8DEC8]/45 focus:border-[#E2B45A] focus:outline-none focus:ring-1 focus:ring-[#E2B45A]"
                      />
                      <button
                        type="submit"
                        disabled={!nameDraft.trim() || savingName}
                        className="rounded-xl bg-[#E2B45A] px-5 py-2.5 text-sm font-semibold text-[#17120A] whitespace-nowrap transition-colors hover:bg-[#ECC473] disabled:opacity-55"
                      >
                        {savingName ? 'Saving...' : 'Save Tree'}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="flex flex-wrap items-center gap-3">
                    {effectiveIsOwner ? (
                      <>
                        <button
                          type="button"
                          onClick={() => setActiveView('decorate')}
                          className="inline-flex items-center gap-2 rounded-xl bg-[#E2B45A] px-5 py-3 text-sm font-semibold text-[#17120A] transition-colors hover:bg-[#ECC473]"
                        >
                          <Palette className="h-4 w-4" />
                          Decorate Tree
                        </button>
                        <button
                          type="button"
                          onClick={handleOpenShare}
                          className="inline-flex items-center gap-2 rounded-xl border border-[#F5EFE2]/22 bg-[#0B1914]/55 px-5 py-3 text-sm font-medium text-[#FFF8EA] backdrop-blur-sm transition-colors hover:bg-[#17332A]"
                        >
                          <Share2 className="h-4 w-4" />
                          Copy Share Link
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={handleOpenGiftComposer}
                          className="inline-flex items-center gap-2 rounded-xl bg-[#C23B3B] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#D44747]"
                        >
                          <Gift className="h-4 w-4" />
                          Leave a Gift
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowCreateTree(true)}
                          className="inline-flex items-center gap-2 rounded-xl border border-[#F5EFE2]/22 bg-[#0B1914]/55 px-5 py-3 text-sm font-medium text-[#FFF8EA] backdrop-blur-sm transition-colors hover:bg-[#17332A]"
                        >
                          <TreePine className="h-4 w-4" />
                          Create My Own Tree
                        </button>
                      </>
                    )}
                  </div>
                )}

                {/* Holiday Music Box & Snow Control */}
                <div className="pt-1">
                  <MusicBar
                    isPlaying={musicPlaying}
                    trackIndex={trackIndex}
                    volume={volume}
                    snowEnabled={snowEnabled}
                    onTogglePlay={handleTogglePlay}
                    onNextTrack={handleNextTrack}
                    onVolumeChange={handleVolumeChange}
                    onToggleSnow={() => setSnowEnabled((s) => !s)}
                  />
                </div>
              </section>
            )}

            {/* Focal Interactive Tree & Clustered Gifts */}
            <section
              className={`flex flex-col items-center ${
                activeView === 'decorate' && effectiveIsOwner ? 'order-1' : 'order-1 lg:order-2'
              }`}
            >
              {activeView === 'decorate' && effectiveIsOwner && (
                <div className="mb-3 flex w-full max-w-[540px] flex-wrap items-center justify-between gap-3">
                  <h1 className="font-display text-2xl font-semibold text-[#FFF8EA]">
                    {tree.ownerName.trim() ? `${tree.ownerName}'s Tree` : 'My Christmas Tree'}
                  </h1>
                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    className="text-xs font-medium text-[#E2B45A] underline-offset-4 hover:underline"
                  >
                    {musicPlaying ? 'Pause Holiday Music' : 'Play Holiday Music'}
                  </button>
                </div>
              )}

              <ChristmasTree
                tree={tree}
                isDecorateMode={activeView === 'decorate' && effectiveIsOwner}
                selectedOrnament={selectedOrnament}
                removeMode={removeMode}
                onPlaceOrnament={handlePlaceOrnament}
                onMoveOrnament={handleMoveOrnament}
                onRemoveOrnament={handleRemoveOrnament}
                onGiftClick={handleGiftClick}
                recentGiftId={recentGiftId}
                shakingGiftId={shakingGiftId}
              />
            </section>

            {/* Decorate Studio Drawer */}
            {activeView === 'decorate' && effectiveIsOwner && (
              <div className="order-2 w-full">
                <DecorateDrawer
                  tree={tree}
                  selectedOrnament={selectedOrnament}
                  removeMode={removeMode}
                  onSelectOrnament={setSelectedOrnament}
                  onToggleRemoveMode={setRemoveMode}
                  onUpdateTree={handleUpdateTree}
                  onAutoDecorate={handleAutoDecorate}
                  onClearOrnaments={handleClearOrnaments}
                  onClose={() => setActiveView('home')}
                  onOpenShare={handleOpenShare}
                />
              </div>
            )}
          </div>
        )}
      </main>

      {/* Modals */}
      {showShare && (
        <ShareModal
          treeId={tree.id}
          ownerName={displayOwnerName}
          onPreviewFriendView={() => {
            setShowShare(false);
            setActiveView('home');
            setFriendPreview(true);
          }}
          onClose={() => setShowShare(false)}
        />
      )}

      {showGiftComposer && (
        <GiftComposerModal
          ownerName={displayOwnerName}
          onSubmit={handleGiftSubmit}
          onCreateOwnTree={() => {
            setShowGiftComposer(false);
            setShowCreateTree(true);
          }}
          onClose={() => setShowGiftComposer(false)}
        />
      )}

      {selectedGift && (
        <GiftOpenModal
          gift={selectedGift}
          ownerName={displayOwnerName}
          isOwner={effectiveIsOwner}
          countdown={countdown}
          onUnwrap={handleUnwrapGift}
          onShake={holidayAudio.playGiftShake.bind(holidayAudio)}
          onDelete={effectiveIsOwner ? handleDeleteGift : undefined}
          onCreateOwnTree={() => {
            setSelectedGift(null);
            setShowCreateTree(true);
          }}
          onClose={() => setSelectedGift(null)}
        />
      )}

      {showCreateTree && (
        <CreateTreeModal
          onCreate={handleCreateNewTree}
          onClose={() => setShowCreateTree(false)}
        />
      )}

      {/* Subtle inline confirmation toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="anim-modal-in fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-xl border border-[#E2B45A]/35 bg-[#11261F]/95 px-5 py-2.5 text-sm text-[#FFF8EA] shadow-xl backdrop-blur-md"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
