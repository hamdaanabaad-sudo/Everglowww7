import { useState } from 'react';
import { Trash2, Wand2, X } from 'lucide-react';
import {
  GARLAND_OPTIONS,
  LIGHT_COLORWAYS,
  LIGHT_PATTERNS,
  ORNAMENT_CATALOG,
  OrnamentType,
  TREE_SPECIES_OPTIONS,
  TOPPER_OPTIONS,
  TreeData,
} from '../types';
import { OrnamentGraphic } from './ChristmasTree';

interface DecorateDrawerProps {
  tree: TreeData;
  selectedOrnament: OrnamentType;
  removeMode: boolean;
  onSelectOrnament: (type: OrnamentType) => void;
  onToggleRemoveMode: (val: boolean) => void;
  onUpdateTree: (patch: Partial<TreeData>) => void;
  onAutoDecorate: () => void;
  onClearOrnaments: () => void;
  onClose: () => void;
  onOpenShare: () => void;
}

type DecorTab = 'tree' | 'lights' | 'garland' | 'ornaments';

export default function DecorateDrawer({
  tree,
  selectedOrnament,
  removeMode,
  onSelectOrnament,
  onToggleRemoveMode,
  onUpdateTree,
  onAutoDecorate,
  onClearOrnaments,
  onClose,
  onOpenShare,
}: DecorateDrawerProps) {
  const [tab, setTab] = useState<DecorTab>('ornaments');

  return (
    <aside
      aria-label="Tree decoration controls"
      className="flex h-full w-full flex-col rounded-2xl border border-[#F5EFE2]/12 bg-[#0F221C]/88 p-5 text-[#F5EFE2] shadow-2xl backdrop-blur-md lg:max-h-[760px]"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4 border-b border-[#F5EFE2]/10 pb-4">
        <div>
          <h2 className="font-display text-xl font-semibold tracking-tight text-[#FFF8EA]">
            Decorate Your Tree
          </h2>
          <p className="mt-1 text-xs text-[#E8DEC8]/70">
            Changes save automatically as you style your tree.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#E8DEC8]/75 transition-colors hover:bg-[#F5EFE2]/10 hover:text-[#FFF8EA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2B45A]"
          aria-label="Close decorate panel"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Owner Name Input */}
      <div className="mt-4">
        <label htmlFor="decorate-owner-name" className="block text-xs font-medium text-[#E8DEC8]/80">
          Your name on the tree
        </label>
        <input
          id="decorate-owner-name"
          type="text"
          maxLength={40}
          value={tree.ownerName}
          onChange={(e) => {
            const val = e.target.value;
            onUpdateTree({
              ownerName: val,
              title: val.trim() ? `${val.trim()}'s Christmas Tree` : 'My Christmas Tree',
            });
          }}
          placeholder="Enter your name"
          className="mt-1.5 w-full rounded-lg border border-[#F5EFE2]/16 bg-[#0B1914]/75 px-3.5 py-2.5 text-sm text-[#FFF8EA] placeholder:text-[#E8DEC8]/40 focus:border-[#E2B45A] focus:outline-none focus:ring-1 focus:ring-[#E2B45A]"
        />
      </div>

      {/* Segmented Category Tabs */}
      <div className="mt-4 grid grid-cols-4 gap-1 rounded-lg bg-[#091511]/80 p-1">
        {(
          [
            { id: 'ornaments', label: 'Ornaments' },
            { id: 'lights', label: 'Lights' },
            { id: 'tree', label: 'Tree' },
            { id: 'garland', label: 'Garland' },
          ] as { id: DecorTab; label: string }[]
        ).map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded-md px-2 py-2 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2B45A] ${
                active
                  ? 'bg-[#1D3E32] text-[#FFF8EA] shadow-sm'
                  : 'text-[#E8DEC8]/70 hover:text-[#FFF8EA]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Scrollable Tab Content */}
      <div className="subtle-scroll mt-4 flex-1 overflow-y-auto pr-1">
        {tab === 'ornaments' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-[#E8DEC8]/75 tabular-nums">
                {tree.ornaments.length} placed · Max 60
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onToggleRemoveMode(!removeMode)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    removeMode
                      ? 'bg-[#C23B3B] text-white'
                      : 'bg-[#F5EFE2]/8 text-[#E8DEC8] hover:bg-[#F5EFE2]/15'
                  }`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {removeMode ? 'Removing' : 'Remove'}
                </button>
                <button
                  type="button"
                  onClick={onAutoDecorate}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#E2B45A]/18 px-2.5 py-1.5 text-xs font-medium text-[#F5D68E] transition-colors hover:bg-[#E2B45A]/28"
                >
                  <Wand2 className="h-3.5 w-3.5" />
                  Auto
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {ORNAMENT_CATALOG.map((orn) => {
                const isSelected = !removeMode && selectedOrnament === orn.id;
                return (
                  <button
                    key={orn.id}
                    type="button"
                    onClick={() => {
                      onToggleRemoveMode(false);
                      onSelectOrnament(orn.id);
                    }}
                    className={`flex flex-col items-center gap-1.5 rounded-xl border p-2.5 text-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2B45A] ${
                      isSelected
                        ? 'border-[#E2B45A] bg-[#1E3F33]'
                        : 'border-[#F5EFE2]/10 bg-[#0B1914]/55 hover:border-[#F5EFE2]/25 hover:bg-[#163026]'
                    }`}
                  >
                    <svg viewBox="-6 -6 12 12" className="h-8 w-8">
                      <OrnamentGraphic type={orn.id} />
                    </svg>
                    <span className="text-[11px] leading-tight text-[#F5EFE2]/90">
                      {orn.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={onClearOrnaments}
                className="text-xs text-[#E8DEC8]/60 underline-offset-4 transition-colors hover:text-[#F29D9D] hover:underline"
              >
                Clear all ornaments
              </button>
            </div>
          </div>
        )}

        {tab === 'lights' && (
          <div className="space-y-5">
            <div>
              <h3 className="text-xs font-medium text-[#E8DEC8]/80">Light Color</h3>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                {LIGHT_COLORWAYS.map((cw) => {
                  const active = tree.lightColorway === cw.id;
                  return (
                    <button
                      key={cw.id}
                      type="button"
                      onClick={() => onUpdateTree({ lightColorway: cw.id })}
                      className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                        active
                          ? 'border-[#E2B45A] bg-[#1E3F33]'
                          : 'border-[#F5EFE2]/10 bg-[#0B1914]/55 hover:border-[#F5EFE2]/25'
                      }`}
                    >
                      <span className="flex shrink-0 items-center -space-x-1">
                        {cw.colors.slice(0, 3).map((hex, i) => (
                          <span
                            key={i}
                            className="h-3.5 w-3.5 rounded-full border border-black/30"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </span>
                      <span className="truncate text-xs font-medium text-[#F5EFE2]">
                        {cw.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-medium text-[#E8DEC8]/80">Glow Pattern</h3>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                {LIGHT_PATTERNS.map((pat) => {
                  const active = tree.lightPattern === pat.id;
                  return (
                    <button
                      key={pat.id}
                      type="button"
                      onClick={() => onUpdateTree({ lightPattern: pat.id })}
                      className={`rounded-xl border px-3 py-2.5 text-xs font-medium transition-colors ${
                        active
                          ? 'border-[#E2B45A] bg-[#1E3F33] text-[#FFF8EA]'
                          : 'border-[#F5EFE2]/10 bg-[#0B1914]/55 text-[#E8DEC8]/80 hover:border-[#F5EFE2]/25'
                      }`}
                    >
                      {pat.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {tab === 'tree' && (
          <div className="space-y-5">
            <div>
              <h3 className="text-xs font-medium text-[#E8DEC8]/80">Tree Style</h3>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                {TREE_SPECIES_OPTIONS.map((sp) => {
                  const active = tree.species === sp.id;
                  return (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() => onUpdateTree({ species: sp.id })}
                      className={`flex items-center gap-2.5 rounded-xl border px-3 py-3 text-left transition-colors ${
                        active
                          ? 'border-[#E2B45A] bg-[#1E3F33]'
                          : 'border-[#F5EFE2]/10 bg-[#0B1914]/55 hover:border-[#F5EFE2]/25'
                      }`}
                    >
                      <span
                        className="h-6 w-6 shrink-0 rounded-full border border-[#F5EFE2]/20"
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

            <div>
              <h3 className="text-xs font-medium text-[#E8DEC8]/80">Tree Topper</h3>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                {TOPPER_OPTIONS.map((top) => {
                  const active = tree.topper === top.id;
                  return (
                    <button
                      key={top.id}
                      type="button"
                      onClick={() => onUpdateTree({ topper: top.id })}
                      className={`rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition-colors ${
                        active
                          ? 'border-[#E2B45A] bg-[#1E3F33] text-[#FFF8EA]'
                          : 'border-[#F5EFE2]/10 bg-[#0B1914]/55 text-[#E8DEC8]/80 hover:border-[#F5EFE2]/25'
                      }`}
                    >
                      {top.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {tab === 'garland' && (
          <div className="space-y-2.5">
            <h3 className="text-xs font-medium text-[#E8DEC8]/80">Choose Garland</h3>
            {GARLAND_OPTIONS.map((g) => {
              const active = tree.garland === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => onUpdateTree({ garland: g.id })}
                  className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-3 text-left transition-colors ${
                    active
                      ? 'border-[#E2B45A] bg-[#1E3F33] text-[#FFF8EA]'
                      : 'border-[#F5EFE2]/10 bg-[#0B1914]/55 text-[#E8DEC8]/85 hover:border-[#F5EFE2]/25'
                  }`}
                >
                  <span className="text-sm font-medium">{g.label}</span>
                  <span className="text-xs text-[#E2B45A]">{active ? 'Selected' : ''}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer CTA */}
      <div className="mt-4 border-t border-[#F5EFE2]/10 pt-4">
        <button
          type="button"
          onClick={onOpenShare}
          className="w-full rounded-xl bg-[#E2B45A] px-4 py-3 text-sm font-semibold text-[#17120A] transition-colors hover:bg-[#ECC473] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFF0C4]"
        >
          Done Decorating · Share Link
        </button>
      </div>
    </aside>
  );
}
