interface HighlightedNarrationTextProps {
  text: string;
  activeWordIndex: number;
  startOffset?: number;
  isActivePlayback: boolean;
  onWordClick?: (globalWordIndex: number) => void;
  className?: string;
}

export function HighlightedNarrationText({
  text,
  activeWordIndex,
  startOffset = 0,
  isActivePlayback,
  onWordClick,
  className = '',
}: HighlightedNarrationTextProps) {
  const words = text.trim().split(/\s+/).filter(Boolean);

  return (
    <span className={className}>
      {words.map((word, idx) => {
        const globalIdx = startOffset + idx;
        const isCurrent = isActivePlayback && activeWordIndex === globalIdx;
        const isSpoken = isActivePlayback && activeWordIndex > globalIdx;

        return (
          <span key={`${globalIdx}-${word}`}>
            <span
              onClick={onWordClick ? () => onWordClick(globalIdx) : undefined}
              className={`rounded-sm px-[2px] transition-colors duration-150 ${
                onWordClick ? 'cursor-pointer hover:text-amber-300' : ''
              } ${
                isCurrent
                  ? 'bg-amber-400 font-semibold text-[#09090B] shadow-sm shadow-amber-500/30'
                  : isSpoken
                    ? 'text-white'
                    : ''
              }`}
            >
              {word}
            </span>
            {idx < words.length - 1 ? ' ' : ''}
          </span>
        );
      })}
    </span>
  );
}
