import React, { useEffect, useState } from 'react';
import { Sparkles, ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { TourStep } from '../data/bloomTours';

interface Props {
  tabTitle: string;
  steps: TourStep[];
  onClose: () => void;
}

export const BloomTourOverlay: React.FC<Props> = ({ tabTitle, steps, onClose }) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);

  const validSteps = steps.filter((s) => document.querySelector(s.selector));
  const list = validSteps.length > 0 ? validSteps : steps;
  const current = list[Math.min(stepIdx, list.length - 1)];

  useEffect(() => {
    if (!current) return;
    const updateRect = () => {
      const el = document.querySelector(current.selector);
      if (el) {
        setRect(el.getBoundingClientRect());
      } else {
        setRect(null);
      }
    };
    const target = document.querySelector(current.selector);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    const timer = window.setTimeout(updateRect, 260);
    window.addEventListener('resize', updateRect);
    window.addEventListener('scroll', updateRect, true);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', updateRect);
      window.removeEventListener('scroll', updateRect, true);
    };
  }, [current, stepIdx]);

  if (!current) return null;

  const isLast = stepIdx >= list.length - 1;

  return (
    <div className="fixed inset-0 z-50 pointer-events-none">
      {rect ? (
        <div
          className="fixed rounded-2xl transition-all duration-300 pointer-events-none"
          style={{
            top: Math.max(4, rect.top - 6),
            left: Math.max(4, rect.left - 6),
            width: rect.width + 12,
            height: rect.height + 12,
            border: '2px solid var(--accent)',
            boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.58), 0 0 24px var(--accent)',
          }}
        />
      ) : (
        <div className="fixed inset-0 bg-black/55" />
      )}

      <div
        className="fixed bottom-24 right-6 w-80 max-w-[calc(100vw-3rem)] rounded-2xl border p-4 shadow-2xl pointer-events-auto space-y-3"
        style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--accent)', color: 'var(--text-main)' }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-extrabold" style={{ color: 'var(--accent)' }}>
            <Sparkles className="w-4 h-4" /> Гайд Блума · {tabTitle}
          </div>
          <button type="button" onClick={onClose} className="p-1 rounded-lg opacity-70 hover:opacity-100">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-1">
          <div className="text-sm font-bold">{current.title}</div>
          <p className="text-xs leading-relaxed opacity-85">{current.description}</p>
        </div>

        <div className="flex items-center justify-between pt-1">
          <span className="text-[11px] font-bold opacity-60">Шаг {stepIdx + 1} из {list.length}</span>
          <div className="flex items-center gap-1.5">
            {stepIdx > 0 && (
              <button type="button" onClick={() => setStepIdx((i) => i - 1)} className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-bold" style={{ borderColor: 'var(--border-color)' }}>
                <ChevronLeft className="w-3.5 h-3.5" /> Назад
              </button>
            )}
            <button type="button" onClick={() => (isLast ? onClose() : setStepIdx((i) => i + 1))} className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}>
              {isLast ? 'Завершить' : <>Далее <ChevronRight className="w-3.5 h-3.5" /></>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
