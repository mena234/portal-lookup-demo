'use client';

import { useEffect, useState, type RefObject } from 'react';

type Box = { top: number; left: number; width: number; height: number };
type Position = {
  spotlight: Box | null;
  card: { top: number; left: number } | null;
};

// Keep the guide beside the real interface. On narrow screens it becomes a bottom sheet.
export function useTourPosition(
  open: boolean,
  target: string | null,
  popup: RefObject<HTMLDivElement | null>,
) {
  const [position, setPosition] = useState<Position>({
    spotlight: null,
    card: null,
  });
  useEffect(() => {
    if (!open) return;
    let frame = 0;
    const element = target ? document.querySelector<HTMLElement>(target) : null;
    const measure = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      if (!element || !popup.current) {
        setPosition({ spotlight: null, card: null });
        return;
      }
      const rect = element.getBoundingClientRect();
      const cardWidth = popup.current.offsetWidth;
      const cardHeight = popup.current.offsetHeight;
      const small = width < 900;
      const left = Math.max(8, rect.left - 6);
      const top = Math.max(8, rect.top - 6);
      const spotlight = {
        left,
        top,
        width: Math.max(0, Math.min(width - 8, rect.right + 6) - left),
        height: Math.max(0, Math.min(height - 8, rect.bottom + 6) - top),
      };
      let cardLeft = width - cardWidth - 24;
      let cardTop = Math.max(24, Math.min(rect.top, height - cardHeight - 24));
      if (rect.right + cardWidth + 48 < width) cardLeft = rect.right + 24;
      else if (rect.left > cardWidth + 48)
        cardLeft = rect.left - cardWidth - 24;
      else cardTop = Math.min(rect.bottom + 24, height - cardHeight - 24);
      setPosition({
        spotlight,
        card: small
          ? null
          : { left: Math.max(16, cardLeft), top: Math.max(16, cardTop) },
      });
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    if (element) {
      const rect = element.getBoundingClientRect();
      window.scrollTo({
        top: Math.max(0, window.scrollY + rect.top - 96),
        behavior: 'instant',
      });
    }
    schedule();
    const observer = new ResizeObserver(schedule);
    if (element) observer.observe(element);
    if (popup.current) observer.observe(popup.current);
    window.addEventListener('resize', schedule);
    window.addEventListener('scroll', schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('resize', schedule);
      window.removeEventListener('scroll', schedule);
    };
  }, [open, target, popup]);
  return position;
}
