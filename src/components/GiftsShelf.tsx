import { Gift } from 'lucide-react';
import { GiftItem } from '../types';
import { ChristmasCountdown, formatGiftDate } from '../lib/christmas';
import GiftBoxSvg from './GiftBoxSvg';

interface GiftsShelfProps {
  gifts: GiftItem[];
  ownerName: string;
  isOwner: boolean;
  countdown: ChristmasCountdown;
  onSelectGift: (gift: GiftItem) => void;
  onLeaveGift: () => void;
}

export default function GiftsShelf({
  gifts,
  ownerName,
  isOwner,
  countdown,
  onSelectGift,
  onLeaveGift,
}: GiftsShelfProps) {
  const openedCount = gifts.filter((g) => Boolean(g.openedAt)).length;
  const sealedCount = gifts.length - openedCount;

  return (
    <section
      aria-label="Gifts under the tree"
      className="mx-auto w-full max-w-5xl rounded-2xl border border-[#F5EFE2]/12 bg-[#0D1F19]/84 p-6 backdrop-blur-md sm:p-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#F5EFE2]/10 pb-5">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#FFF8EA]">
            Gifts for {ownerName || 'You'}
          </h2>
          <p className="mt-1 text-sm text-[#E8DEC8]/75 tabular-nums">
            {gifts.length} {gifts.length === 1 ? 'present' : 'presents'}
            <span className="mx-2 text-[#E8DEC8]/35">·</span>
            {sealedCount} sealed
            <span className="mx-2 text-[#E8DEC8]/35">·</span>
            {openedCount} opened
            <span className="mx-2 text-[#E8DEC8]/35">·</span>
            {countdown.label}
          </p>
        </div>

        <button
          type="button"
          onClick={onLeaveGift}
          className="inline-flex items-center gap-2 rounded-xl bg-[#E2B45A] px-4 py-2.5 text-sm font-semibold text-[#17120A] transition-colors hover:bg-[#ECC473]"
        >
          <Gift className="h-4 w-4" />
          {isOwner ? 'Add a Gift' : 'Leave a Gift'}
        </button>
      </div>

      {gifts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-14 text-center">
          <div className="h-24 w-24 opacity-80">
            <GiftBoxSvg
              shape="square"
              boxColor="#A92C33"
              ribbonColor="#E5BD68"
              pattern="snow"
              bowStyle="double-loop"
            />
          </div>
          <p className="mt-3 font-display text-lg text-[#FFF8EA]">
            Waiting for the first holiday present
          </p>
          <p className="mt-1.5 max-w-sm text-sm text-[#E8DEC8]/70">
            Share your tree link with friends and family so they can customize a gift box and write
            you a Christmas note.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {gifts.map((gift) => {
            const isOpened = Boolean(gift.openedAt);
            return (
              <button
                key={gift.id}
                type="button"
                onClick={() => onSelectGift(gift)}
                className="group flex flex-col items-center rounded-xl border border-[#F5EFE2]/10 bg-[#0B1914]/65 p-4 text-center transition-all hover:-translate-y-1 hover:border-[#E2B45A]/50 hover:bg-[#142B23] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2B45A]"
              >
                <div className="h-24 w-24 transition-transform duration-200 group-hover:scale-105">
                  <GiftBoxSvg
                    shape={gift.shape}
                    boxColor={gift.boxColor}
                    ribbonColor={gift.ribbonColor}
                    pattern={gift.pattern}
                    bowStyle={gift.bowStyle}
                    isOpen={isOpened}
                  />
                </div>
                <span className="mt-2 w-full truncate font-medium text-[#FFF8EA]">
                  From {gift.senderName}
                </span>
                <span className="mt-1 text-xs text-[#E8DEC8]/65">
                  {formatGiftDate(gift.createdAt)} · {isOpened ? 'Opened' : 'Sealed'}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
