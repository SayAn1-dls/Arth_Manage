import type { HTMLAttributes } from 'react';
import { cn } from './cn.js';

/**
 * Short, uppercase, wide-tracked label. tone="ember" is the kit's sanctioned Ember-as-text case
 * (Ember on Ink is 7.17:1); use tone="ink" on Ember fills.
 */
export function Eyebrow({
  tone = 'ink',
  className,
  ...rest
}: HTMLAttributes<HTMLSpanElement> & { tone?: 'ink' | 'graphite' | 'ember' }) {
  return (
    <span
      className={cn(
        'text-xs font-bold uppercase tracking-eyebrow',
        { ink: 'text-ink', graphite: 'text-graphite', ember: 'text-ember' }[tone],
        className,
      )}
      {...rest}
    />
  );
}
