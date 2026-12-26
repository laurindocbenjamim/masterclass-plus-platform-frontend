import React, { useEffect, useRef, useState } from 'react';

interface KemetizScrollRevealProps {
  children: React.ReactNode;
  delayMs?: number;
  className?: string;
}

/**
 * Smooth GPU-composited scroll-reveal wrapper for text blocks and cards on /eko.
 * Uses IntersectionObserver once per element and honors prefers-reduced-motion.
 */
export function KemetizScrollReveal({
  children,
  delayMs = 0,
  className = '',
}: KemetizScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.14, rootMargin: '0px 0px -32px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={delayMs ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`eko-scroll-reveal ${visible ? 'is-visible' : ''} ${className}`}
    >
      {children}
    </div>
  );
}
