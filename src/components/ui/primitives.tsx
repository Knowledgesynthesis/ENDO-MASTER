import { useId, type ReactNode } from 'react';
import { Link } from 'react-router';
import { AlertTriangle, BookOpen, CheckCircle2, Info, Lightbulb, OctagonAlert } from 'lucide-react';
import { REF_BY_ID } from '../../data/references';

export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ');
}

export type Tone = 'ok' | 'warn' | 'danger' | 'info' | 'neutral';

export const TONE_STYLES: Record<Tone, { box: string; text: string; dot: string; soft: string }> = {
  ok: {
    box: 'border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/40',
    text: 'text-emerald-800 dark:text-emerald-200',
    dot: 'bg-emerald-500',
    soft: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200',
  },
  warn: {
    box: 'border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/40',
    text: 'text-amber-900 dark:text-amber-200',
    dot: 'bg-amber-500',
    soft: 'bg-amber-100 text-amber-900 dark:bg-amber-900/60 dark:text-amber-200',
  },
  danger: {
    box: 'border-rose-300 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/40',
    text: 'text-rose-800 dark:text-rose-200',
    dot: 'bg-rose-500',
    soft: 'bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-200',
  },
  info: {
    box: 'border-sky-300 bg-sky-50 dark:border-sky-800 dark:bg-sky-950/40',
    text: 'text-sky-900 dark:text-sky-200',
    dot: 'bg-sky-500',
    soft: 'bg-sky-100 text-sky-900 dark:bg-sky-900/60 dark:text-sky-200',
  },
  neutral: {
    box: 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900',
    text: 'text-slate-800 dark:text-slate-200',
    dot: 'bg-slate-400',
    soft: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
  },
};

export function Card({ title, icon, children, className, actions }: { title?: ReactNode; icon?: ReactNode; children: ReactNode; className?: string; actions?: ReactNode }) {
  return (
    <div className={cx('card', className)}>
      {(title || actions) && (
        <div className="mb-3 flex items-start justify-between gap-3">
          {title && (
            <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
              {icon}
              {title}
            </h3>
          )}
          {actions}
        </div>
      )}
      {children}
    </div>
  );
}

type CalloutKind = 'pitfall' | 'pearl' | 'danger' | 'evidence' | 'info';

const CALLOUT: Record<CalloutKind, { tone: Tone; icon: ReactNode; label: string }> = {
  pitfall: { tone: 'warn', icon: <AlertTriangle className="h-4 w-4" aria-hidden />, label: 'Pitfall' },
  pearl: { tone: 'ok', icon: <Lightbulb className="h-4 w-4" aria-hidden />, label: 'Pearl' },
  danger: { tone: 'danger', icon: <OctagonAlert className="h-4 w-4" aria-hidden />, label: 'Danger' },
  evidence: { tone: 'info', icon: <BookOpen className="h-4 w-4" aria-hidden />, label: 'Evidence' },
  info: { tone: 'neutral', icon: <Info className="h-4 w-4" aria-hidden />, label: 'Note' },
};

export function Callout({ kind = 'info', title, children, refs }: { kind?: CalloutKind; title?: ReactNode; children: ReactNode; refs?: string[] }) {
  const c = CALLOUT[kind];
  const s = TONE_STYLES[c.tone];
  return (
    <div className={cx('rounded-xl border-l-4 p-4 text-sm', s.box)}>
      <div className={cx('mb-1 flex items-center gap-2 font-semibold', s.text)}>
        {c.icon}
        <span>{title ?? c.label}</span>
      </div>
      <div className="leading-relaxed text-slate-700 dark:text-slate-300">{children}</div>
      {refs && refs.length > 0 && (
        <div className="mt-2">
          <Cite ids={refs} />
        </div>
      )}
    </div>
  );
}

export function Badge({ tone = 'neutral', children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return <span className={cx('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold', TONE_STYLES[tone].soft, className)}>{children}</span>;
}

export function Cite({ ids, className }: { ids: string[]; className?: string }) {
  return (
    <span className={cx('inline-flex flex-wrap gap-1 align-middle', className)}>
      {ids.map((id) => {
        const r = REF_BY_ID[id];
        if (!r) return null;
        return (
          <Link
            key={id}
            to={`/references#${id}`}
            title={r.citation}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[0.7rem] font-medium text-slate-600 no-underline hover:border-brand-400 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-brand-300"
          >
            <BookOpen className="h-3 w-3" aria-hidden />
            {r.short}
          </Link>
        );
      })}
    </span>
  );
}

export function NumberField({
  label,
  value,
  onChange,
  unit,
  step = 'any',
  min,
  max,
  hint,
  placeholder,
}: {
  label: ReactNode;
  value: number | null;
  onChange: (v: number | null) => void;
  unit?: ReactNode;
  step?: number | 'any';
  min?: number;
  max?: number;
  hint?: ReactNode;
  placeholder?: string;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          className={cx('input', unit ? 'pr-16' : undefined)}
          value={value ?? ''}
          step={step}
          min={min}
          max={max}
          placeholder={placeholder}
          onChange={(e) => {
            const raw = e.target.value;
            if (raw === '') return onChange(null);
            const n = Number(raw);
            onChange(Number.isFinite(n) ? n : null);
          }}
        />
        {unit && <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs text-slate-500 dark:text-slate-400">{unit}</span>}
      </div>
      {hint && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{hint}</p>}
    </div>
  );
}

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  size = 'md',
}: {
  label?: ReactNode;
  value: T;
  options: { value: T; label: ReactNode }[];
  onChange: (v: T) => void;
  size?: 'sm' | 'md';
}) {
  const id = useId();
  return (
    <div>
      {label && (
        <div id={id} className="label">
          {label}
        </div>
      )}
      <div role="radiogroup" aria-labelledby={label ? id : undefined} className="inline-flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
        {options.map((o) => {
          const active = o.value === value;
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(o.value)}
              className={cx(
                'rounded-lg font-medium transition-colors',
                size === 'sm' ? 'px-2 py-1 text-xs' : 'px-3 py-1.5 text-sm',
                active ? 'bg-white text-brand-800 shadow-xs dark:bg-slate-950 dark:text-brand-300' : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white',
              )}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Toggle({ label, checked, onChange, hint }: { label: ReactNode; checked: boolean; onChange: (v: boolean) => void; hint?: ReactNode }) {
  const id = useId();
  return (
    <label htmlFor={id} className="flex min-w-0 cursor-pointer items-start gap-3 rounded-xl p-1 select-none">
      <input id={id} type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span
        aria-hidden
        className="relative mt-0.5 inline-flex h-5 w-9 shrink-0 rounded-full bg-slate-300 transition-colors peer-checked:bg-brand-600 peer-focus-visible:ring-2 peer-focus-visible:ring-brand-500 after:absolute after:top-0.5 after:left-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-4 dark:bg-slate-600"
      />
      {/* Long words ("nephrocalcinosis") must be able to wrap in a two-column grid on a 320 px phone. */}
      <span className="min-w-0 text-sm [overflow-wrap:anywhere]">
        <span className="font-medium text-slate-800 dark:text-slate-100">{label}</span>
        {hint && <span className="block text-xs text-slate-500 dark:text-slate-400">{hint}</span>}
      </span>
    </label>
  );
}

export function ProgressRing({ value, size = 44, stroke = 5, label }: { value: number; size?: number; stroke?: number; label?: string }) {
  const v = Math.max(0, Math.min(1, value));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <span className="relative inline-flex items-center justify-center" style={{ width: size, height: size }} role="img" aria-label={label ?? `${Math.round(v * 100)}% complete`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-slate-200 dark:stroke-slate-800" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - v)}
          className="stroke-brand-500 transition-[stroke-dashoffset] duration-500"
        />
      </svg>
      <span className="absolute text-[0.65rem] font-bold tabular-nums text-slate-700 dark:text-slate-200">{Math.round(v * 100)}%</span>
    </span>
  );
}

export function ResultBox({ tone, title, children, icon }: { tone: Tone; title: ReactNode; children?: ReactNode; icon?: ReactNode }) {
  const s = TONE_STYLES[tone];
  return (
    <div className={cx('animate-fade-up rounded-xl border p-4', s.box)} role="status" aria-live="polite">
      <div className={cx('flex items-center gap-2 text-base font-bold', s.text)}>
        {icon ?? (tone === 'ok' ? <CheckCircle2 className="h-5 w-5" aria-hidden /> : tone === 'danger' ? <OctagonAlert className="h-5 w-5" aria-hidden /> : <Info className="h-5 w-5" aria-hidden />)}
        {title}
      </div>
      {children && <div className="mt-2 space-y-2 text-sm text-slate-700 dark:text-slate-300">{children}</div>}
    </div>
  );
}

export function Stat({ label, value, unit, tone = 'neutral' }: { label: ReactNode; value: ReactNode; unit?: ReactNode; tone?: Tone }) {
  return (
    <div className={cx('rounded-xl border px-3 py-2', TONE_STYLES[tone].box)}>
      <div className="text-[0.7rem] font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">{label}</div>
      <div className="text-lg font-bold tabular-nums text-slate-900 dark:text-white">
        {value}
        {unit && <span className="ml-1 text-xs font-medium text-slate-500 dark:text-slate-400">{unit}</span>}
      </div>
    </div>
  );
}

export function fmt(n: number | null | undefined, digits = 1): string {
  if (n == null || !Number.isFinite(n)) return '—';
  return n.toFixed(digits).replace(/\.0+$/, '').replace(/(\.\d*?)0+$/, '$1');
}

export function BulletList({ items, className }: { items: ReactNode[]; className?: string }) {
  return (
    <ul className={cx('space-y-1.5 text-sm text-slate-700 dark:text-slate-300', className)}>
      {items.map((it, i) => (
        <li key={i} className="flex gap-2">
          <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
          <span>{it}</span>
        </li>
      ))}
    </ul>
  );
}
