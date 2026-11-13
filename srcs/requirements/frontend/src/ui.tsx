import type { ReactNode } from "react";
import { Plus } from "lucide-react";
import { cx } from "./utils";

/* ============ Class helpers shared by the components ============ */

type BtnVariant = "default" | "primary" | "ghost" | "danger";

const BTN_VARIANTS: Record<BtnVariant, string> = {
  default: "bg-surface-2 enabled:hover:bg-surface-3",
  primary: "bg-fg text-bg enabled:hover:opacity-88",
  ghost: "bg-transparent enabled:hover:bg-surface-2",
  danger: "mr-auto bg-transparent text-danger shadow-[inset_0_0_0_1.5px_var(--danger)] hover:bg-danger/10",
};

export const btn = ({
  variant = "default",
  small = false,
  block = false,
}: { variant?: BtnVariant; small?: boolean; block?: boolean } = {}) =>
  cx(
    "cursor-pointer border-none font-semibold whitespace-nowrap transition-[background-color,opacity,transform] duration-150",
    "enabled:active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45",
    BTN_VARIANTS[variant],
    small ? "rounded-[10px] px-3 py-1.5 text-[0.85rem]" : "rounded-[12px] px-4 py-2.5",
    block && "w-full",
  );

export const iconBtn = (danger = false) =>
  cx(
    "inline-grid size-8 shrink-0 cursor-pointer place-items-center rounded-full border-none bg-transparent text-muted",
    "transition-colors duration-150 hover:bg-surface-2",
    danger ? "hover:text-danger" : "hover:text-fg",
  );

export const linkBtn = "cursor-pointer border-none bg-transparent p-0 font-semibold text-accent hover:underline";

/** Form field label: caption above its input. */
export const field = "flex flex-col gap-1.5 text-[0.82rem] font-semibold text-muted";
export const form = "flex flex-col gap-3.5";
export const grow = "flex-[1_1_140px]";

/** Bordered white card (transaction groups, settings groups). */
export const card = "overflow-hidden rounded-[18px] border border-line bg-surface shadow-card";

export const groupRow = (tone: "default" | "button" | "danger" = "default") =>
  cx(
    "flex w-full flex-row items-center justify-between gap-2.5 border-0 border-t border-line bg-transparent px-4 py-3",
    "text-left text-[0.95rem] first:border-t-0",
    tone === "danger" ? "font-semibold text-danger" : "font-medium text-fg",
    tone !== "default" && "cursor-pointer hover:bg-surface-2",
  );

export const narrowPage = "mx-auto max-w-[560px]";
export const muted = "text-muted";
export const kindColor = (kind: string) => (kind === "income" ? "text-income" : kind === "expense" ? "text-expense" : "");

/** Uppercase small heading ("TAGS", "ACCOUNT"). */
export const sectionHeading = "text-[0.78rem] font-semibold tracking-[0.04em] text-muted uppercase";

/* ============ Small shared components ============ */

export function ErrorBox({ children }: { children: ReactNode }) {
  if (!children) return null;
  return (
    <div className="mb-3 rounded-[12px] bg-danger/12 px-3.5 py-2.5 text-[0.88rem] whitespace-pre-line text-danger">
      {children}
    </div>
  );
}

export function EmptyText({ children }: { children: ReactNode }) {
  return <p className="m-0 py-7 text-center text-muted">{children}</p>;
}

export function Optional() {
  return <span className="text-muted">(optional)</span>;
}

/** Floating "+" button, above the dock. */
export function Fab({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      className={cx(
        "fixed right-[max(20px,calc(50%-430px))] bottom-[100px] z-30 grid size-[52px] cursor-pointer place-items-center",
        "rounded-full border-none bg-fg text-bg shadow-pop transition-transform duration-150 hover:scale-[1.06]",
        "max-sm:right-4 max-sm:bottom-24",
      )}
      onClick={onClick}
      aria-label={label}
    >
      <Plus size={24} />
    </button>
  );
}

export interface TotalItem {
  label: string;
  value: ReactNode;
  className?: string;
}

/** Row of totals: first left-aligned, last right-aligned (a middle one is centered, or right-aligned in a card). */
export function Totals({ items, asCard = false }: { items: TotalItem[]; asCard?: boolean }) {
  return (
    <div
      className={cx(
        "flex justify-between gap-3",
        asCard
          ? "rounded-[20px] border border-line bg-surface px-[18px] py-3.5 shadow-card"
          : "px-2 pt-3.5 pb-1",
      )}
    >
      {items.map((item, i) => {
        const last = i === items.length - 1;
        const middle = i > 0 && !last;
        return (
          <div
            key={item.label}
            className={cx(
              "flex flex-col gap-0.5",
              i > 0 && (last || asCard ? "items-end" : middle && "items-center"),
            )}
          >
            <span className="text-[0.75rem] text-muted">{item.label}</span>
            <strong className={cx("text-[1.15rem] tabular-nums", item.className)}>{item.value}</strong>
          </div>
        );
      })}
    </div>
  );
}

/** Rounded pill showing a tag name next to a transaction. */
export function TagPill({ children, inTitle = false }: { children: ReactNode; inTitle?: boolean }) {
  return (
    <span
      className={cx(
        "inline-block rounded-full bg-surface-2 px-[7px] py-px align-[1px] text-[0.7rem] font-semibold text-muted",
        inTitle ? "ml-1" : "mr-1.5",
      )}
    >
      {children}
    </span>
  );
}
