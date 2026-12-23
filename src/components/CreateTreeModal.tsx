import { useState } from 'react';
import { X } from 'lucide-react';
import { TREE_SPECIES_OPTIONS, TreeSpecies } from '../types';

interface CreateTreeModalProps {
  onCreate: (name: string, species: TreeSpecies) => Promise<void>;
  onClose: () => void;
}

export default function CreateTreeModal({ onCreate, onClose }: CreateTreeModalProps) {
  const [name, setName] = useState('');
  const [species, setSpecies] = useState<TreeSpecies>('nordic-pine');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = name.trim();
    if (!cleaned) {
      setError('Please enter your name for the tree.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await onCreate(cleaned, species);
    } catch {
      setError('Could not create your tree right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060E0B]/78 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-tree-title"
    >
      <form
        onSubmit={handleSubmit}
        className="anim-modal-in w-full max-w-md rounded-2xl border border-[#F5EFE2]/16 bg-[#10241E] p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="create-tree-title" className="font-display text-xl font-semibold text-[#FFF8EA]">
              Create Your Own Tree
            </h2>
            <p className="mt-1 text-sm text-[#E8DEC8]/75">
              Set your name, decorate your tree with lights and ornaments, and share your link so
              friends can leave gifts under it.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#E8DEC8]/75 transition-colors hover:bg-[#F5EFE2]/10 hover:text-[#FFF8EA]"
            aria-label="Close dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5">
          <label htmlFor="new-tree-name" className="block text-sm font-medium text-[#FFF8EA]">
            Your name
          </label>
          <input
            id="new-tree-name"
            type="text"
            autoFocus
            maxLength={40}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError('');
            }}
            placeholder="e.g., Maya or Alex"
            className="mt-2 w-full rounded-xl border border-[#F5EFE2]/18 bg-[#0B1914]/80 px-4 py-3 text-base text-[#FFF8EA] placeholder:text-[#E8DEC8]/40 focus:border-[#E2B45A] focus:outline-none focus:ring-1 focus:ring-[#E2B45A]"
          />
        </div>

        <div className="mt-4">
          <span className="block text-xs font-medium text-[#E8DEC8]/80">Choose tree style</span>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {TREE_SPECIES_OPTIONS.map((sp) => {
              const active = species === sp.id;
              return (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => setSpecies(sp.id)}
                  className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                    active
                      ? 'border-[#E2B45A] bg-[#1D3F33]'
                      : 'border-[#F5EFE2]/10 bg-[#0B1914]/55 hover:border-[#F5EFE2]/25'
                  }`}
                >
                  <span
                    className="h-5 w-5 shrink-0 rounded-full border border-[#F5EFE2]/20"
                    style={{
                      background: `linear-gradient(135deg, ${sp.highlight} 0%, ${sp.layers[1]} 55%, ${sp.layers[0]} 100%)`,
                    }}
                  />
                  <span className="text-xs font-medium text-[#F5EFE2]">{sp.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {error && <p className="mt-3 text-sm text-[#F49B9B]">{error}</p>}

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-2.5 text-sm font-medium text-[#E8DEC8]/80 transition-colors hover:bg-[#F5EFE2]/10 hover:text-[#FFF8EA]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-[#E2B45A] px-5 py-2.5 text-sm font-semibold text-[#17120A] transition-colors hover:bg-[#ECC473] disabled:opacity-60"
          >
            {submitting ? 'Creating...' : 'Start Decorating'}
          </button>
        </div>
      </form>
    </div>
  );
}
