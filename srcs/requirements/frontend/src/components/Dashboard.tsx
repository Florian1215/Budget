import { useMemo, useState } from "react";
import { ChevronDown, Plus } from "lucide-react";
import { errorMessage } from "../api";
import { useCategories, useSummary } from "../queries";
import type { Kind } from "../types";
import { cx, formatMoney, monthRange } from "../utils";
import { CategoryIcon } from "../icons";
import { ErrorBox } from "../ui";
import CategoryModal from "./CategoryModal";
import { NewCategoryModal } from "./CategoryForm";
import LimitBar, { TileProgress, limitState } from "./LimitBar";
import { tileBase, tileMotion, tileName, tileSize, tileTint } from "./Tile";

const SECTIONS: { kind: Kind; title: string }[] = [
  { kind: "expense", title: "Expense" },
  { kind: "income", title: "Income" },
];

export default function Dashboard({ month }: { month: Date }) {
  const [openId, setOpenId] = useState<number | null>(null);
  const [creating, setCreating] = useState<Kind | null>(null);
  const [collapsed, setCollapsed] = useState<Partial<Record<Kind, boolean>>>({});

  const range = useMemo(() => monthRange(month), [month]);

  const categoriesQuery = useCategories(range);
  const summaryQuery = useSummary(range);
  const categories = categoriesQuery.data ?? [];
  const summary = summaryQuery.data;
  const queryError = categoriesQuery.error ?? summaryQuery.error;
  const error = queryError ? errorMessage(queryError) : "";

  const openCategory = categories.find((c) => c.id === openId);

  return (
    <>
      <ErrorBox>{error}</ErrorBox>

      {SECTIONS.map(({ kind, title }) => {
        const items = categories.filter((c) => c.kind === kind);
        const isCollapsed = collapsed[kind];
        return (
          <section key={kind} className="mt-3.5 mb-[26px]">
            <button
              className="mx-auto mb-3.5 flex cursor-pointer items-center gap-1.5 rounded-[8px] border-none bg-transparent px-2 py-1 text-[1rem] font-medium"
              onClick={() => setCollapsed((s) => ({ ...s, [kind]: !s[kind] }))}
            >
              {title} <strong className="font-bold">{formatMoney(summary?.[kind])}</strong>
              <span
                className={cx(
                  "grid size-[18px] place-items-center rounded-full bg-surface-2 text-muted transition-transform duration-200",
                  isCollapsed && "-rotate-90",
                )}
              >
                <ChevronDown size={14} strokeWidth={2.5} />
              </span>
            </button>

            {!isCollapsed && kind === "expense" && summary?.limit && (
              <div className="mx-auto mb-3.5 flex max-w-[560px] justify-center" title="Sum of your category limits">
                <LimitBar spent={summary.expense} limit={summary.limit}/>
              </div>
            )}

            {!isCollapsed && (
              <div className="flex flex-wrap justify-center gap-3">
                {items.map((c) => (
                  <button
                    key={c.id}
                    className={cx(
                      tileBase,
                      tileSize,
                      tileTint,
                      tileMotion,
                      "justify-between hover:shadow-pop",
                      c.monthly_limit && "pb-4",
                    )}
                    style={{ "--cat": c.color }}
                    onClick={() => setOpenId(c.id)}
                  >
                    <span className={tileName}>{c.name}</span>
                    <CategoryIcon icon={c.icon} color={c.color} size={36} />
                    <span
                      className={cx(
                        "text-[0.85rem] font-bold tabular-nums",
                        limitState(Number(c.total), Number(c.monthly_limit)) === "over" && "text-expense",
                      )}
                    >
                      {formatMoney(c.total)}
                    </span>
                    {c.monthly_limit && <TileProgress spent={c.total} limit={c.monthly_limit} />}
                    {c.note && (
                      <span className="absolute top-2 right-2 size-1.5 rounded-full bg-(--cat)" title={c.note} />
                    )}
                  </button>
                ))}
                <button
                  className={cx(
                    tileBase,
                    tileSize,
                    tileMotion,
                    "justify-center bg-transparent text-[0.8rem] font-semibold text-muted",
                    "shadow-[inset_0_0_0_1.5px_var(--border)] hover:text-fg hover:shadow-[inset_0_0_0_1.5px_var(--muted)]",
                  )}
                  onClick={() => setCreating(kind)}
                  aria-label={`New ${kind} category`}
                >
                  <Plus size={22} />
                  <span>New</span>
                </button>
              </div>
            )}
          </section>
        );
      })}

      {summary && (
        <p className="my-2 text-center text-muted">
          Balance{" "}
          <strong className={cx("text-[1.05rem]", Number(summary.balance) < 0 ? "text-expense" : "text-income")}>
            {formatMoney(summary.balance)}
          </strong>
        </p>
      )}

      {creating && (
        <NewCategoryModal
          kind={creating}
          onClose={() => setCreating(null)}
          onSaved={() => setCreating(null)}
        />
      )}

      {openCategory && (
        <CategoryModal category={openCategory} month={month} onClose={() => setOpenId(null)} />
      )}
    </>
  );
}
