import { useState } from 'react';
import { Calendar, Gift, Lock, Trash2, X } from 'lucide-react';
import { GiftItem } from '../types';
import { ChristmasCountdown, formatGiftDate } from '../lib/christmas';
import GiftBoxSvg from './GiftBoxSvg';

interface GiftOpenModalProps {
  gift: GiftItem;
  ownerName: string;
  isOwner: boolean;
  countdown: ChristmasCountdown;
  onUnwrap: (giftId: string) => void;
  onShake: () => void;
  onDelete?: (giftId: string) => void;
  onCreateOwnTree: () => void;
  onClose: () => void;
}

const PARCHMENT_BG = '/src/assets/images/parchment_card_bg_1798002356941.jpg';

export default function GiftOpenModal({
  gift,
  ownerName,
  isOwner,
  countdown,
  onUnwrap,
  onShake,
  onDelete,
  onCreateOwnTree,
  onClose,
}: GiftOpenModalProps) {
  const [shaking, setShaking] = useState(false);
  const [justUnwrapped, setJustUnwrapped] = useState(false);
  const [imgError, setImgError] = useState(false);

  const isRevealed = Boolean(gift.openedAt) || justUnwrapped;
  const canOpenFreely = countdown.isChristmasOrAfter;

  const triggerShake = () => {
    setShaking(false);
    window.setTimeout(() => setShaking(true), 10);
    onShake();
  };

  const handleOpen = () => {
    setJustUnwrapped(true);
    onUnwrap(gift.id);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060E0B]/82 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gift-open-title"
    >
      <div className="anim-modal-in relative w-full max-w-lg overflow-hidden rounded-2xl border border-[#F5EFE2]/16 bg-[#10241E] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#F5EFE2]/10 px-6 py-4">
          <div>
            <h2 id="gift-open-title" className="font-display text-lg font-semibold text-[#FFF8EA]">
              Gift from {gift.senderName}
            </h2>
            <p className="mt-0.5 text-xs text-[#E8DEC8]/70">
              For {ownerName || 'You'} · Sent {formatGiftDate(gift.createdAt)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#E8DEC8]/75 transition-colors hover:bg-[#F5EFE2]/10 hover:text-[#FFF8EA]"
            aria-label="Close gift card"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          {!isRevealed ? (
            <div className="flex flex-col items-center text-center">
              <button
                type="button"
                onClick={triggerShake}
                className={`h-44 w-44 cursor-pointer transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2B45A] rounded-2xl ${
                  shaking ? 'anim-gift-rattle' : ''
                }`}
                aria-label="Shake gift box"
              >
                <GiftBoxSvg
                  shape={gift.shape}
                  boxColor={gift.boxColor}
                  ribbonColor={gift.ribbonColor}
                  pattern={gift.pattern}
                  bowStyle={gift.bowStyle}
                />
              </button>

              {isOwner ? (
                <>
                  <div className="mt-3 inline-flex items-center gap-2 text-xs text-[#F2D28B]">
                    {canOpenFreely ? (
                      <Gift className="h-3.5 w-3.5" />
                    ) : (
                      <Calendar className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {canOpenFreely
                        ? 'Christmas Day is here — ready to unwrap'
                        : `Sealed for Christmas Day · ${countdown.shortLabel}`}
                    </span>
                  </div>
                  <p className="mt-2 max-w-sm text-sm text-[#E8DEC8]/75">
                    {canOpenFreely
                      ? `Tap below to lift the lid and read the note ${gift.senderName} left for you.`
                      : 'Tap the gift to give it a shake, or open it now as an early preview.'}
                  </p>
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={handleOpen}
                      className="rounded-xl bg-[#E2B45A] px-5 py-2.5 text-sm font-semibold text-[#17120A] transition-colors hover:bg-[#ECC473]"
                    >
                      {canOpenFreely ? 'Unwrap Gift' : 'Open Early (Preview)'}
                    </button>
                    <button
                      type="button"
                      onClick={triggerShake}
                      className="rounded-xl border border-[#F5EFE2]/18 px-4 py-2.5 text-sm font-medium text-[#F5EFE2] transition-colors hover:bg-[#F5EFE2]/10"
                    >
                      Shake Gift
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="mt-3 inline-flex items-center gap-2 text-xs text-[#E8DEC8]/80">
                    <Lock className="h-3.5 w-3.5 text-[#E2B45A]" />
                    <span>Only {ownerName || 'the tree owner'} can open this gift</span>
                  </div>
                  <p className="mt-2 max-w-sm text-sm text-[#E8DEC8]/70">
                    This wrapped message is sealed under the tree for {ownerName || 'your friend'} to
                    unwrap on Christmas Day.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-6 rounded-xl border border-[#F5EFE2]/18 px-5 py-2.5 text-sm font-medium text-[#F5EFE2] transition-colors hover:bg-[#F5EFE2]/10"
                  >
                    Back to Tree
                  </button>
                </>
              )}
            </div>
          ) : (
            <div className="anim-card-reveal flex flex-col items-center">
              {/* Popped gift mini emblem */}
              <div className="-mt-1 mb-3 h-20 w-20">
                <GiftBoxSvg
                  shape={gift.shape}
                  boxColor={gift.boxColor}
                  ribbonColor={gift.ribbonColor}
                  pattern={gift.pattern}
                  bowStyle={gift.bowStyle}
                  isOpen
                />
              </div>

              {/* Embossed ivory holiday stationery letter card */}
              <div className="relative w-full overflow-hidden rounded-xl border border-[#D4C3A3] bg-[#FBF6EB] px-8 py-9 text-[#2D2216] shadow-lg">
                {!imgError && (
                  <img
                    src={PARCHMENT_BG}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="pointer-events-none absolute inset-0 h-full w-full scale-[1.28] object-cover opacity-55"
                  />
                )}
                <div className="relative z-10 text-center">
                  <p className="font-display text-xs italic tracking-wide text-[#7A5E36]">
                    Merry Christmas
                  </p>
                  <p className="mt-4 whitespace-pre-wrap font-display text-lg leading-relaxed text-[#2A1F14]">
                    “{gift.message}”
                  </p>
                  <p className="mt-6 text-sm font-semibold text-[#6F4E26]">
                    — {gift.senderName}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex w-full flex-wrap items-center justify-between gap-3">
                {isOwner && onDelete ? (
                  <button
                    type="button"
                    onClick={() => onDelete(gift.id)}
                    className="inline-flex items-center gap-1.5 text-xs text-[#E8DEC8]/60 transition-colors hover:text-[#F49B9B]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove gift
                  </button>
                ) : (
                  <span />
                )}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onCreateOwnTree}
                    className="rounded-xl border border-[#F5EFE2]/20 px-4 py-2 text-xs font-medium text-[#F5EFE2] transition-colors hover:bg-[#F5EFE2]/10"
                  >
                    Create Another Tree
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl bg-[#E2B45A] px-4 py-2 text-xs font-semibold text-[#17120A] transition-colors hover:bg-[#ECC473]"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
