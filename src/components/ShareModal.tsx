import { useState } from 'react';
import { Check, Copy, Eye, Share2, X } from 'lucide-react';
import { getTreeShareUrl } from '../lib/christmas';

interface ShareModalProps {
  treeId: string;
  ownerName: string;
  onPreviewFriendView: () => void;
  onClose: () => void;
}

export default function ShareModal({
  treeId,
  ownerName,
  onPreviewFriendView,
  onClose,
}: ShareModalProps) {
  const [copied, setCopied] = useState(false);
  const shareUrl = getTreeShareUrl(treeId);
  const displayName = ownerName.trim() || 'My';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // Fallback selection copy
      const input = document.getElementById('share-tree-url') as HTMLInputElement | null;
      if (input) {
        input.select();
        document.execCommand('copy');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2400);
      }
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${displayName}'s Christmas Tree on Everglow`,
          text: `Leave a custom wrapped gift and Christmas message under ${displayName}'s tree!`,
          url: shareUrl,
        });
      } catch {
        // User dismissed share sheet
      }
    } else {
      handleCopy();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060E0B]/78 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
    >
      <div className="anim-modal-in w-full max-w-md rounded-2xl border border-[#F5EFE2]/16 bg-[#10241E] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="share-modal-title" className="font-display text-xl font-semibold text-[#FFF8EA]">
              Share Your Tree
            </h2>
            <p className="mt-1 text-sm text-[#E8DEC8]/75">
              Send this link so friends can write your holiday message, customize a gift box, and
              place it under your tree.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#E8DEC8]/75 transition-colors hover:bg-[#F5EFE2]/10 hover:text-[#FFF8EA]"
            aria-label="Close share dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5">
          <label htmlFor="share-tree-url" className="block text-xs font-medium text-[#E8DEC8]/80">
            Your personal tree link
          </label>
          <div className="mt-2 flex items-center gap-2">
            <input
              id="share-tree-url"
              type="text"
              readOnly
              value={shareUrl}
              onFocus={(e) => e.currentTarget.select()}
              className="flex-1 truncate rounded-xl border border-[#F5EFE2]/16 bg-[#0B1914]/80 px-3.5 py-2.5 text-sm text-[#F5EFE2] focus:border-[#E2B45A] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#E2B45A] px-4 py-2.5 text-sm font-semibold text-[#17120A] transition-colors hover:bg-[#ECC473]"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={handleNativeShare}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#F5EFE2]/18 px-4 py-2.5 text-sm font-medium text-[#FFF8EA] transition-colors hover:bg-[#F5EFE2]/10"
          >
            <Share2 className="h-4 w-4" />
            Send Link
          </button>
          <button
            type="button"
            onClick={onPreviewFriendView}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E2B45A]/35 bg-[#E2B45A]/12 px-4 py-2.5 text-sm font-medium text-[#F5D68E] transition-colors hover:bg-[#E2B45A]/22"
          >
            <Eye className="h-4 w-4" />
            Preview Friend View
          </button>
        </div>
      </div>
    </div>
  );
}
