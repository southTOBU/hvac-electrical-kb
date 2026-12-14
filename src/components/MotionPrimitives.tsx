import type React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import NumberFlow, { type Format } from '@number-flow/react';
import * as Tooltip from '@radix-ui/react-tooltip';
import { playDetent } from '../utils/tactileAudio';

export const SPRING_DETENT = {
  type: 'spring' as const,
  stiffness: 520,
  damping: 38,
  mass: 0.72,
};

export const SPRING_PANEL = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 34,
  mass: 0.85,
};

export const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

export interface SegOption<T extends string> {
  value: T;
  label: React.ReactNode;
  badge?: React.ReactNode;
  ariaLabel?: string;
}

interface SlidingSegmentedProps<T extends string> {
  layoutGroupId: string;
  value: T;
  options: readonly SegOption<T>[];
  onChange: (next: T) => void;
  ariaLabel: string;
  className?: string;
  role?: 'tablist' | 'group';
}

export function SlidingSegmented<T extends string>({
  layoutGroupId,
  value,
  options,
  onChange,
  ariaLabel,
  className = '',
}: SlidingSegmentedProps<T>) {
  const reduced = useReducedMotion();

  return (
    <fieldset className={`seg v7-seg ${className}`.trim()} aria-label={ariaLabel}>
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            aria-label={opt.ariaLabel}
            className={`seg-btn v7-seg-btn ${active ? 'is-on' : ''}`}
            onClick={() => {
              if (!active) {
                playDetent();
                onChange(opt.value);
              }
            }}
          >
            {active && (
              <motion.span
                layoutId={layoutGroupId}
                className="v7-seg-indicator"
                transition={reduced ? { duration: 0.01 } : SPRING_DETENT}
                aria-hidden="true"
              />
            )}
            <span className="v7-seg-content">
              {opt.label}
              {opt.badge !== undefined && <span className="v7-seg-badge num">{opt.badge}</span>}
            </span>
          </button>
        );
      })}
    </fieldset>
  );
}

interface InstrumentTooltipProps {
  content: React.ReactNode;
  children: React.ReactElement;
  side?: 'top' | 'right' | 'bottom' | 'left';
  delayDuration?: number;
}

export const InstrumentTooltip: React.FC<InstrumentTooltipProps> = ({
  content,
  children,
  side = 'top',
  delayDuration = 220,
}) => (
  <Tooltip.Root delayDuration={delayDuration}>
    <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
    <Tooltip.Portal>
      <Tooltip.Content className="v7-tooltip" side={side} sideOffset={6} collisionPadding={10}>
        {content}
        <Tooltip.Arrow className="v7-tooltip-arrow" width={9} height={5} />
      </Tooltip.Content>
    </Tooltip.Portal>
  </Tooltip.Root>
);

export const TooltipGlobalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Tooltip.Provider delayDuration={240} skipDelayDuration={120}>
    {children}
  </Tooltip.Provider>
);

interface LiveNumProps {
  value: number;
  format?: Format;
  suffix?: string;
  prefix?: string;
  className?: string;
}

export const LiveNum: React.FC<LiveNumProps> = ({ value, format, suffix, prefix, className }) => {
  const reduced = useReducedMotion();
  if (reduced) {
    const minF = format?.minimumFractionDigits ?? 0;
    const maxF = format?.maximumFractionDigits ?? minF;
    const formatted = Number.isFinite(value)
      ? value.toLocaleString('en-US', {
          minimumFractionDigits: minF,
          maximumFractionDigits: maxF,
          useGrouping: format?.useGrouping ?? false,
        })
      : String(value);
    return (
      <span className={`num ${className ?? ''}`.trim()}>
        {prefix}
        {formatted}
        {suffix}
      </span>
    );
  }
  return (
    <NumberFlow
      value={value}
      format={format}
      prefix={prefix}
      suffix={suffix}
      className={className}
      willChange
    />
  );
};

interface ViewStageProps {
  viewKey: string;
  children: React.ReactNode;
  className?: string;
}

export const ViewStage: React.FC<ViewStageProps> = ({ viewKey, children, className }) => {
  const reduced = useReducedMotion();
  return (
    <motion.div
      key={viewKey}
      className={className}
      initial={reduced ? false : { opacity: 0, y: 7 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduced ? { duration: 0.01 } : { duration: 0.24, ease: EASE_OUT_EXPO }}
    >
      {children}
    </motion.div>
  );
};
