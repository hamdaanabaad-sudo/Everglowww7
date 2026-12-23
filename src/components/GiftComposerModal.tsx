import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Gift, X } from 'lucide-react';
import {
  BOW_STYLES,
  BowStyle,
  GIFT_COLORS,
  GIFT_PATTERNS,
  GIFT_SHAPES,
  GiftItem,
  GiftPattern,
  GiftShape,
  RIBBON_COLORS,
} from '../types';
import GiftBoxSvg from './GiftBoxSvg';

interface GiftComposerModalProps {
  ownerName: string;
  onSubmit: (gift: Omit<GiftItem, 'id' | 'createdAt' | 'openedAt'>) => Promise<void>;
  onCreateOwnTree: () => void;
  onClose: () => void;
}

const MESSAGE_STARTERS = [
  'Wishing you warmth, laughter, and the brightest Christmas morning!',
  'So grateful for every memory we shared this year. Merry Christmas!',
  'Hope your holidays are filled with good food, cozy nights, and joy.',
];

export default function GiftComposerModal({
  ownerName,
  onSubmit,
  onCreateOwnTree,
  onClose,
}: GiftComposerModalProps) {
  const [step, setStep] = useState<'write' | 'wrap' | 'done'>('write');
  const [senderName, setSenderName] = useState('');
  const [message, setMessage] = useState('');
  const [shape, setShape] = useState<GiftShape>('square');
  const [boxColor, setBoxColor] = useState(GIFT_COLORS[0].hex);
  const [ribbonColor, setRibbonColor] = useState(RIBBON_COLORS[0].hex);
  const [pattern, setPattern] = useState<GiftPattern>('snow');
  const [bowStyle, setBowStyle] = useState<BowStyle>('double-loop');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const displayOwner = ownerName.trim() || 'your friend';

  const handleNext = () => {
    if (!senderName.trim()) {
      setError('Please write your name first so they know who this gift is from.');
      return;
    }
    if (!message.trim()) {
      setError('Please write a short holiday message to tuck inside the gift.');
      return;
    }
    setError('');
    setStep('wrap');
  };

  const handlePlaceGift = async () => {
    if (submitting) return;
    setSubmitting(true);
    setError('');
    try {
      await onSubmit({
        senderName: senderName.trim(),
        message: message.trim(),
        shape,
        boxColor,
        ribbonColor,
        pattern,
        bowStyle,
      });
      setStep('done');
    } catch {
      setError('Could not place your gift right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060E0B]/78 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gift-composer-title"
    >
      <div className="anim-modal-in relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#F5EFE2]/16 bg-[#10241E] shadow-2xl">
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-[#F5EFE2]/10 px-6 py-4">
          <div>
            <h2
              id="gift-composer-title"
              className="font-display text-xl font-semibold text-[#FFF8EA]"
            >
              {step === 'write'
                ? `Leave a Gift for ${displayOwner}`
                : step === 'wrap'
                ? 'Wrap & Customize Your Gift'
                : 'Gift Placed Under the Tree'}
            </h2>
            {step !== 'done' && (
              <p className="mt-0.5 text-xs text-[#E8DEC8]/70">
                Step {step === 'write' ? '1' : '2'} of 2 · Opens on Christmas Day
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#E8DEC8]/75 transition-colors hover:bg-[#F5EFE2]/10 hover:text-[#FFF8EA]"
            aria-label="Close gift studio"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content body */}
        <div className="subtle-scroll flex-1 overflow-y-auto px-6 py-5">
          {step === 'write' && (
            <div className="space-y-5">
              <div>
                <label htmlFor="gift-sender-name" className="block text-sm font-medium text-[#FFF8EA]">
                  Your name
                </label>
                <input
                  id="gift-sender-name"
                  type="text"
                  maxLength={36}
                  autoFocus
                  value={senderName}
                  onChange={(e) => {
                    setSenderName(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Write your name first"
                  className="mt-2 w-full rounded-xl border border-[#F5EFE2]/18 bg-[#0B1914]/80 px-4 py-3 text-base text-[#FFF8EA] placeholder:text-[#E8DEC8]/40 focus:border-[#E2B45A] focus:outline-none focus:ring-1 focus:ring-[#E2B45A]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="gift-message" className="text-sm font-medium text-[#FFF8EA]">
                    Your Christmas message
                  </label>
                  <span className="text-xs text-[#E8DEC8]/55 tabular-nums">
                    {message.length}/600
                  </span>
                </div>
                <textarea
                  id="gift-message"
                  rows={5}
                  maxLength={600}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder={`Write a warm holiday note for ${displayOwner}...`}
                  className="mt-2 w-full resize-none rounded-xl border border-[#2B2012]/20 bg-[#FBF6EA] px-4 py-3.5 text-base leading-relaxed text-[#2A2015] placeholder:text-[#7D6C56]/70 focus:border-[#E2B45A] focus:outline-none focus:ring-2 focus:ring-[#E2B45A]"
                />
              </div>

              <div>
                <span className="block text-xs text-[#E8DEC8]/65">Quick message starters</span>
                <div className="mt-2 flex flex-col gap-1.5">
                  {MESSAGE_STARTERS.map((starter) => (
                    <button
                      key={starter}
                      type="button"
                      onClick={() => setMessage(starter)}
                      className="rounded-lg border border-[#F5EFE2]/10 bg-[#0B1914]/55 px-3 py-2 text-left text-xs text-[#E8DEC8]/85 transition-colors hover:border-[#E2B45A]/50 hover:bg-[#163127]"
                    >
                      {starter}
                    </button>
                  ))}
                </div>
              </div>

              {error && <p className="text-sm text-[#F49B9B]">{error}</p>}
            </div>
          )}

          {step === 'wrap' && (
            <div className="grid gap-6 md:grid-cols-[210px_1fr]">
              {/* Live Gift Preview */}
              <div className="flex flex-col items-center justify-center rounded-2xl border border-[#F5EFE2]/12 bg-[#0B1914]/65 p-5">
                <div className="h-40 w-40">
                  <GiftBoxSvg
                    shape={shape}
                    boxColor={boxColor}
                    ribbonColor={ribbonColor}
                    pattern={pattern}
                    bowStyle={bowStyle}
                  />
                </div>
                <span className="mt-2 rounded-sm border border-[#B89D6A]/45 bg-[#F8F1E1] px-2.5 py-0.5 text-xs font-medium text-[#2A2015] shadow-sm">
                  From {senderName.trim() || 'You'}
                </span>
                <p className="mt-3 text-center text-xs text-[#E8DEC8]/65">
                  Live preview under {displayOwner}&apos;s tree
                </p>
              </div>

              {/* Pickers */}
              <div className="space-y-4">
                {/* Shape */}
                <div>
                  <span className="block text-xs font-medium text-[#E8DEC8]/80">Gift Shape</span>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {GIFT_SHAPES.map((s) => {
                      const active = shape === s.id;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setShape(s.id)}
                          className={`rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors ${
                            active
                              ? 'border-[#E2B45A] bg-[#1D3F33] text-[#FFF8EA]'
                              : 'border-[#F5EFE2]/10 bg-[#0B1914]/55 text-[#E8DEC8]/80 hover:border-[#F5EFE2]/25'
                          }`}
                        >
                          {s.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Wrapping Color */}
                <div>
                  <span className="block text-xs font-medium text-[#E8DEC8]/80">
                    Wrapping Color
                  </span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {GIFT_COLORS.map((c) => {
                      const active = boxColor === c.hex;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          title={c.label}
                          aria-label={`Wrapping color: ${c.label}`}
                          onClick={() => setBoxColor(c.hex)}
                          className={`h-8 w-8 rounded-full border-2 transition-transform hover:scale-105 ${
                            active ? 'scale-110 border-[#FFF8EA] ring-2 ring-[#E2B45A]' : 'border-[#F5EFE2]/20'
                          }`}
                          style={{ backgroundColor: c.hex }}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Wrapping Pattern */}
                <div>
                  <span className="block text-xs font-medium text-[#E8DEC8]/80">Pattern</span>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {GIFT_PATTERNS.map((p) => {
                      const active = pattern === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setPattern(p.id)}
                          className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                            active
                              ? 'border-[#E2B45A] bg-[#1D3F33] text-[#FFF8EA]'
                              : 'border-[#F5EFE2]/10 bg-[#0B1914]/55 text-[#E8DEC8]/80 hover:border-[#F5EFE2]/25'
                          }`}
                        >
                          {p.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Ribbon Color */}
                <div>
                  <span className="block text-xs font-medium text-[#E8DEC8]/80">Ribbon Color</span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {RIBBON_COLORS.map((r) => {
                      const active = ribbonColor === r.hex;
                      return (
                        <button
                          key={r.id}
                          type="button"
                          title={r.label}
                          aria-label={`Ribbon color: ${r.label}`}
                          onClick={() => setRibbonColor(r.hex)}
                          className={`h-8 w-8 rounded-full border-2 transition-transform hover:scale-105 ${
                            active ? 'scale-110 border-[#FFF8EA] ring-2 ring-[#E2B45A]' : 'border-[#F5EFE2]/20'
                          }`}
                          style={{ backgroundColor: r.hex }}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Bow Style */}
                <div>
                  <span className="block text-xs font-medium text-[#E8DEC8]/80">Bow Style</span>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {BOW_STYLES.map((b) => {
                      const active = bowStyle === b.id;
                      return (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => setBowStyle(b.id)}
                          className={`rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors ${
                            active
                              ? 'border-[#E2B45A] bg-[#1D3F33] text-[#FFF8EA]'
                              : 'border-[#F5EFE2]/10 bg-[#0B1914]/55 text-[#E8DEC8]/80 hover:border-[#F5EFE2]/25'
                          }`}
                        >
                          {b.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {error && <p className="text-sm text-[#F49B9B]">{error}</p>}
              </div>
            </div>
          )}

          {step === 'done' && (
            <div className="flex flex-col items-center py-6 text-center">
              <div className="anim-gift-drop h-32 w-32">
                <GiftBoxSvg
                  shape={shape}
                  boxColor={boxColor}
                  ribbonColor={ribbonColor}
                  pattern={pattern}
                  bowStyle={bowStyle}
                />
              </div>
              <div className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-[#F2D28B]">
                <Check className="h-4 w-4" />
                Tucked beneath {displayOwner}&apos;s tree
              </div>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-[#E8DEC8]/80">
                Your wrapped gift from <strong className="text-[#FFF8EA]">{senderName}</strong> is
                waiting to be opened on Christmas Day. Want to decorate your own tree and send your
                link back?
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={onCreateOwnTree}
                  className="rounded-xl bg-[#E2B45A] px-5 py-2.5 text-sm font-semibold text-[#17120A] transition-colors hover:bg-[#ECC473]"
                >
                  Create My Own Tree
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-[#F5EFE2]/20 px-5 py-2.5 text-sm font-medium text-[#F5EFE2] transition-colors hover:bg-[#F5EFE2]/10"
                >
                  View the Tree
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer actions */}
        {step !== 'done' && (
          <div className="flex items-center justify-between gap-3 border-t border-[#F5EFE2]/10 px-6 py-4">
            {step === 'write' ? (
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl px-4 py-2.5 text-sm font-medium text-[#E8DEC8]/80 transition-colors hover:bg-[#F5EFE2]/10 hover:text-[#FFF8EA]"
              >
                Cancel
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setStep('write')}
                className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-medium text-[#E8DEC8]/80 transition-colors hover:bg-[#F5EFE2]/10 hover:text-[#FFF8EA]"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Message
              </button>
            )}

            {step === 'write' ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 rounded-xl bg-[#E2B45A] px-5 py-2.5 text-sm font-semibold text-[#17120A] transition-colors hover:bg-[#ECC473]"
              >
                Choose Gift Wrap
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handlePlaceGift}
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-[#C23B3B] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#D44747] disabled:opacity-60"
              >
                <Gift className="h-4 w-4" />
                {submitting ? 'Placing Gift...' : 'Place Under Tree'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
