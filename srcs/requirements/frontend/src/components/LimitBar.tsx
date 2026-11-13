import type { Decimal } from "../types";
import { cx, formatMoney } from "../utils";

export type LimitState = "ok" | "warn" | "over";

/** ok below 80 %, warn from 80 %, over above 100 %. */
export function limitState(spent: number, limit: number): LimitState | null {
  if (!limit) return null;
  const ratio = spent / limit;
  return ratio > 1 ? "over" : ratio >= 0.8 ? "warn" : "ok";
}

/** Color of each state; `ok` falls back to `okColor` (income green, or the category color on tiles). */
const stateColor = (state: LimitState | null, okColor: string) =>
  state === "over" ? "var(--expense)" : state === "warn" ? "#f59e0b" : okColor;

interface Props {
  spent: Decimal | number | null;
  limit: Decimal | number;
  onClick?: () => void;
  label?: string;
}

/** "Spent / Left" strip with a progress fill, as shown in the category popup. */
export default function LimitBar({ spent, limit, onClick, label }: Props) {
  const s = Number(spent || 0);
  const l = Number(limit);
  const pct = Math.round((s / l) * 100);
  const left = l - s;
  const Tag = onClick ? "button" : "div";

  return (
    <Tag
      className={cx(
        "relative isolate mb-4 flex w-full items-center justify-between gap-2.5 overflow-hidden rounded-[14px] border-none px-3.5 py-2.5",
        "bg-[color-mix(in_srgb,var(--state)_14%,var(--surface))] text-left text-(--state)",
        onClick && "cursor-pointer hover:brightness-[0.98]",
      )}
      style={{ "--state": stateColor(limitState(s, l), "var(--income)") }}
      onClick={onClick}
      type={onClick ? "button" : undefined}
    >
      <span
        className="absolute inset-y-0 left-0 -z-1 bg-[color-mix(in_srgb,var(--state)_22%,transparent)] transition-[width] duration-400"
        style={{ width: `${Math.min(pct, 100)}%` }}
      />
      <Side value={formatMoney(s)} caption={`${pct}% Spent`} />
      {label && <span className="text-[0.75rem] font-semibold text-muted">{label}</span>}
      <Side
        right
        value={left >= 0 ? formatMoney(left) : `${formatMoney(-left)} over`}
        caption={left >= 0 ? `${Math.max(100 - pct, 0)}% Left of ${formatMoney(l)}` : `Limit ${formatMoney(l)}`}
      />
    </Tag>
  );
}

function Side({ value, caption, right = false }: { value: string; caption: string; right?: boolean }) {
  return (
    <span className={cx("flex flex-col leading-[1.25]", right && "items-end text-right")}>
      <strong className="text-[0.95rem] tabular-nums">{value}</strong>
      <small className="text-[0.72rem] font-semibold opacity-85">{caption}</small>
    </span>
  );
}

/** Thin progress line for category tiles. */
export function TileProgress({ spent, limit }: { spent: Decimal | null; limit: Decimal }) {
  const s = Number(spent || 0);
  const pct = Math.min((s / Number(limit)) * 100, 100);
  return (
    <span
      className="absolute right-3 bottom-1.5 left-3 h-[3px] overflow-hidden rounded-[3px] bg-[color-mix(in_srgb,var(--text)_10%,transparent)]"
      style={{ "--state": stateColor(limitState(s, Number(limit)), "var(--cat)") }}
    >
      <span className="block h-full rounded-[3px] bg-(--state)" style={{ width: `${pct}%` }} />
    </span>
  );
}
