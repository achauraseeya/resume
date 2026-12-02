import React, {useEffect, useRef, useState} from 'react';
import {useInView} from 'motion/react';

interface AnimatedCounterProps {
  value?: string;
  target?: number;
  durationMs?: number;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  target,
  durationMs = 900,
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, {once: true, amount: 'some'});

  const rawString = value !== undefined ? value.trim() : String(target ?? 0);
  const match = rawString.match(/^([^\d]*)(\d+(?:\.\d+)?)(.*)$/);
  const prefix = match ? match[1] : '';
  const numStr = match ? match[2] : '';
  const suffix = match ? match[3] : '';
  const numericTarget = match ? parseFloat(numStr) : target ?? 0;
  const decimalPlaces = numStr.includes('.') ? numStr.split('.')[1].length : 0;
  const hasNumericPart = Boolean(match) || target !== undefined;

  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (!isInView || !hasNumericPart) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setDisplayValue(numericTarget);
      return;
    }

    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = eased * numericTarget;
      setDisplayValue(
        decimalPlaces > 0
          ? Number(current.toFixed(decimalPlaces))
          : Math.round(current)
      );
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isInView, hasNumericPart, numericTarget, decimalPlaces, durationMs]);

  if (!hasNumericPart) {
    return <span ref={ref}>{rawString}</span>;
  }

  const formattedNum =
    decimalPlaces > 0 ? displayValue.toFixed(decimalPlaces) : String(displayValue);

  return (
    <span ref={ref}>
      {prefix}
      {formattedNum}
      {suffix}
    </span>
  );
};
