import { Pencil, Repeat, Trash2 } from "lucide-react";
import { errorMessage } from "../api";
import { useDeleteTransaction } from "../queries";
import type { ISODate, Transaction } from "../types";
import { cx, formatDayHeader, formatMoney, formatTime } from "../utils";
import { CategoryIcon } from "../icons";
import { EmptyText, ErrorBox, TagPill, card, iconBtn, kindColor } from "../ui";

interface DayGroup {
  date: ISODate;
  items: Transaction[];
  income: number;
  expense: number;
}

function groupByDay(transactions: Transaction[]): DayGroup[] {
  const groups: DayGroup[] = [];
  transactions.forEach((t) => {
    let g = groups[groups.length - 1];
    if (!g || g.date !== t.date) {
      g = { date: t.date, items: [], income: 0, expense: 0 };
      groups.push(g);
    }
    g.items.push(t);
    g[t.kind] += Number(t.amount);
  });
  return groups;
}

/** One row of a transaction list (also used for recurring rules). */
export const txRow = "group flex items-center gap-3 border-t border-line px-3.5 py-2.5";
export const txMain = "min-w-0 flex-1";
export const txTitle = "flex items-center gap-1.5 overflow-hidden font-semibold text-ellipsis whitespace-nowrap";
export const txSub = "truncate text-[0.8rem] text-muted";
export const txRight = "flex flex-col items-end gap-px";
export const txAmount = (kind: string) => cx("font-bold whitespace-nowrap tabular-nums", kindColor(kind));
export const txTime = "text-[0.72rem] whitespace-nowrap text-muted";

interface Props {
  transactions: Transaction[];
  /** When given, adds an edit button next to delete. */
  onEdit?: (tx: Transaction) => void;
  empty?: string;
}

/** Transactions grouped by day, newest first (the API already orders them). */
export default function TransactionList({ transactions, onEdit, empty = "No transactions." }: Props) {
  const deleteTransaction = useDeleteTransaction();

  const remove = (tx: Transaction) => {
    if (!window.confirm("Delete this transaction?")) return;
    deleteTransaction.mutate(tx.id);
  };

  const deleteError = deleteTransaction.error ? errorMessage(deleteTransaction.error) : "";

  if (!transactions.length) return <EmptyText>{empty}</EmptyText>;

  return (
    <div className="flex flex-col gap-3.5">
      <ErrorBox>{deleteError}</ErrorBox>
      {groupByDay(transactions).map((g) => (
        <section key={g.date} className={card}>
          <header className="flex justify-between px-3.5 pt-2.5 pb-1.5 text-[0.75rem] font-semibold">
            <span>{formatDayHeader(g.date)}</span>
            <span className="flex gap-2.5 text-muted">
              {g.income > 0 && (
                <span>
                  IN <span className="text-income">{formatMoney(g.income)}</span>
                </span>
              )}
              {g.expense > 0 && (
                <span>
                  OUT <span className="text-expense">{formatMoney(g.expense)}</span>
                </span>
              )}
            </span>
          </header>
          <ul>
            {g.items.map((tx) => (
              <li key={tx.id} className={txRow}>
                <CategoryIcon icon={tx.category_icon} color={tx.category_color} size={36} />
                <div className={txMain}>
                  <div className={txTitle}>
                    {tx.category_name}
                    {tx.recurring && <Repeat size={12} className="text-muted" aria-label="Recurring" />}
                  </div>
                  {(tx.tag_name || tx.description) && (
                    <div className={txSub}>
                      {tx.tag_name && <TagPill>{tx.tag_name}</TagPill>}
                      {tx.description}
                    </div>
                  )}
                </div>
                <div className={txRight}>
                  <span className={txAmount(tx.kind)}>
                    {tx.kind === "expense" ? "-" : "+"}
                    {formatMoney(tx.amount)}
                  </span>
                  <span className={txTime}>{formatTime(tx.created_at)}</span>
                </div>
                <div
                  className={cx(
                    "flex opacity-0 transition-opacity duration-150",
                    "group-hover:opacity-100 focus-within:opacity-100 [@media(hover:none)]:opacity-70",
                  )}
                >
                  {onEdit && (
                    <button className={iconBtn()} onClick={() => onEdit(tx)} aria-label="Edit transaction" title="Edit">
                      <Pencil size={15} />
                    </button>
                  )}
                  <button className={iconBtn(true)} onClick={() => remove(tx)} aria-label="Delete transaction" title="Delete">
                    <Trash2 size={15} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
