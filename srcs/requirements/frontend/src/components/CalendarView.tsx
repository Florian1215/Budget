import { useCallback, useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";
import { api, errorMessage } from "../api";
import type { Category, ISODate, Transaction } from "../types";
import { cx, defaultDateFor, formatDayHeader, formatMoney, monthRange, toISO, todayISO } from "../utils";
import { ErrorBox, Fab, Totals } from "../ui";
import Modal from "./Modal";
import TransactionForm from "./TransactionForm";
import TransactionList from "./TransactionList";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const compact = (v: number) => formatMoney(v).replace(/[.,]00(?=\D*$)/, "");

const dayAmount = "max-w-full truncate text-[0.68rem] font-semibold tabular-nums max-sm:text-[0.58rem]";

export default function CalendarView({ month }: { month: Date }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selected, setSelected] = useState<ISODate | null>(null);
  const [adding, setAdding] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [error, setError] = useState("");

  const range = useMemo(() => monthRange(month), [month]);

  const load = useCallback(async () => {
    try {
      const [tx, cats] = await Promise.all([api.transactions(range), api.categories()]);
      setTransactions(tx);
      setCategories(cats);
      setError("");
    } catch (err) {
      setError(errorMessage(err));
    }
  }, [range]);

  useEffect(() => {
    load();
    setSelected(null);
  }, [load]);

  const byDay = useMemo(() => {
    const map: Record<ISODate, { income: number; expense: number }> = {};
    transactions.forEach((t) => {
      const d = (map[t.date] ||= { income: 0, expense: 0 });
      d[t.kind] += Number(t.amount);
    });
    return map;
  }, [transactions]);

  // Six-ish rows, Monday first, padded with the neighbouring months' days.
  const cells = useMemo(() => {
    const y = month.getFullYear();
    const m = month.getMonth();
    const lead = (new Date(y, m, 1).getDay() + 6) % 7;
    const days = new Date(y, m + 1, 0).getDate();
    const total = Math.ceil((lead + days) / 7) * 7;
    return Array.from({ length: total }, (_, i) => {
      const d = new Date(y, m, i - lead + 1);
      return { iso: toISO(d), day: d.getDate(), inMonth: d.getMonth() === m };
    });
  }, [month]);

  const totals = useMemo(
    () =>
      transactions.reduce(
        (acc, t) => ({ ...acc, [t.kind]: acc[t.kind] + Number(t.amount) }),
        { income: 0, expense: 0 },
      ),
    [transactions],
  );

  const today = todayISO();
  const visible = selected ? transactions.filter((t) => t.date === selected) : transactions;

  return (
    <>
      <ErrorBox>{error}</ErrorBox>

      <div className="mb-[18px] rounded-[20px] border border-line bg-surface p-2.5 shadow-card">
        <div className="grid grid-cols-7 gap-[5px]">
          {WEEKDAYS.map((w) => (
            <div key={w} className="pt-1 pb-0.5 text-center text-[0.75rem] text-muted">
              {w}
            </div>
          ))}
          {cells.map(({ iso, day, inMonth }) => {
            const d = byDay[iso];
            const isSelected = iso === selected;
            return (
              <button
                key={iso}
                disabled={!inMonth}
                className={cx(
                  "relative flex min-h-[58px] cursor-pointer flex-col items-center gap-px overflow-hidden rounded-[8px] border-none",
                  "px-0.5 py-1.5 transition-colors duration-150 enabled:hover:bg-surface-3 disabled:cursor-default",
                  "max-sm:min-h-[50px] max-sm:px-px max-sm:py-[5px]",
                  !inMonth
                    ? "bg-[color-mix(in_srgb,var(--surface-2)_45%,transparent)]"
                    : isSelected
                      ? "bg-highlight"
                      : "bg-surface-2",
                  iso === today &&
                    "after:absolute after:top-1.5 after:right-1.5 after:size-[5px] after:rounded-full after:bg-expense after:content-['']",
                )}
                onClick={() => setSelected((s) => (s === iso ? null : iso))}
              >
                <span
                  className={cx(
                    "text-[0.85rem]",
                    !inMonth
                      ? "font-medium text-muted opacity-60"
                      : isSelected
                        ? "font-bold text-highlight-fg"
                        : "font-medium text-accent",
                  )}
                >
                  {day}
                </span>
                {d?.income > 0 && <span className={cx(dayAmount, "text-income")}>{compact(d.income)}</span>}
                {d?.expense > 0 && <span className={cx(dayAmount, "text-expense")}>{compact(d.expense)}</span>}
              </button>
            );
          })}
        </div>

        <Totals
          items={[
            { label: "Income", value: formatMoney(totals.income), className: "text-income" },
            { label: "Expense", value: formatMoney(totals.expense), className: "text-expense" },
            { label: "Balance", value: formatMoney(totals.income - totals.expense) },
          ]}
        />
      </div>

      {selected && (
        <div className="mb-3 flex justify-center">
          <button
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-none bg-highlight px-3 py-1.5 text-[0.85rem] font-semibold text-highlight-fg"
            onClick={() => setSelected(null)}
          >
            {formatDayHeader(selected)} <X size={14} />
          </button>
        </div>
      )}

      <TransactionList
        transactions={visible}
        onDeleted={load}
        onEdit={setEditingTx}
        empty={selected ? "Nothing on this day." : "No transactions this month."}
      />

      {categories.length > 0 && <Fab onClick={() => setAdding(true)} label="Add transaction" />}

      {editingTx && (
        <Modal title="Edit transaction" onClose={() => setEditingTx(null)}>
          <TransactionForm
            categories={categories}
            transaction={editingTx}
            onSaved={() => {
              setEditingTx(null);
              load();
            }}
          />
        </Modal>
      )}

      {adding && (
        <Modal title="New transaction" onClose={() => setAdding(false)}>
          <TransactionForm
            categories={categories}
            defaultDate={selected || defaultDateFor(month)}
            onSaved={() => {
              setAdding(false);
              load();
            }}
          />
        </Modal>
      )}
    </>
  );
}
