import { X } from 'lucide-react';
import { siteConfig } from '../../data/siteConfig';

interface CompareModalProps {
  open: boolean;
  onClose: () => void;
  onInspectWatch: (modelIdx: number) => void;
  onInquireWatch: (modelIdx: number) => void;
}

export function CompareModal({
  open,
  onClose,
  onInspectWatch,
  onInquireWatch,
}: CompareModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Compare Timepieces"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#07070A]/88 px-4 py-8 backdrop-blur-md"
    >
      <div className="max-h-[90vh] w-full max-w-5xl overflow-y-auto border border-[#D4A27F]/35 bg-[#07070A] p-6 text-[#E8E6E1] md:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-[#D4A27F]/20 pb-4">
          <div>
            <p className="font-mono-tech text-[10px] text-[#D4A27F]">Side-by-Side Comparison</p>
            <h2 className="mt-1 font-editorial text-2xl md:text-3xl">Maison Valcou Collection</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison"
            className="flex cursor-pointer items-center gap-1.5 border border-[#D4A27F]/40 px-3 py-1.5 font-mono-tech text-[10px] text-[#E8E6E1] transition-colors hover:border-[#D4A27F] hover:text-[#D4A27F]"
          >
            <X className="h-3.5 w-3.5" />
            <span>Close</span>
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
          {siteConfig.watches.map((watch, idx) => (
            <div
              key={watch.id}
              className="flex flex-col justify-between border border-[#D4A27F]/25 bg-[#0E1B3D]/25 p-5"
            >
              <div>
                <p className="font-mono-tech text-[10px] text-[#D4A27F]">{watch.reference}</p>
                <h3 className="mt-1 font-editorial text-2xl text-[#E8E6E1]">{watch.name}</h3>
                <p className="mt-1 font-mono-tech text-sm text-[#D4A27F]">{watch.price}</p>
                <p className="mt-3 text-xs leading-relaxed text-[#8A93A6]">{watch.description}</p>

                <dl className="mt-5 space-y-2.5 border-t border-[#D4A27F]/15 pt-4 font-mono-tech text-[10px]">
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#8A93A6]">Caliber</dt>
                    <dd className="text-right text-[#E8E6E1]">{watch.caliber}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#8A93A6]">Diameter</dt>
                    <dd className="text-right text-[#E8E6E1]">{watch.diameter}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#8A93A6]">Power Reserve</dt>
                    <dd className="text-right text-[#E8E6E1]">{watch.powerReserve}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#8A93A6]">Finishes</dt>
                    <dd className="text-right text-[#E8E6E1]">{watch.variants.length} Editions</dd>
                  </div>
                </dl>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onInspectWatch(idx);
                  }}
                  className="cursor-pointer border border-[#D4A27F]/50 py-2 font-mono-tech text-[10px] text-[#D4A27F] transition-colors hover:border-[#D4A27F] hover:bg-[#D4A27F]/15"
                >
                  Inspect 360°
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onInquireWatch(idx);
                  }}
                  className="cursor-pointer border border-[#D4A27F] py-2 font-mono-tech text-[10px] text-[#E8E6E1] transition-colors hover:bg-[#D4A27F] hover:text-[#07070A]"
                >
                  Inquire
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
