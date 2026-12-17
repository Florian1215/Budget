import { useState } from "react";
import { Pencil, Play, Square, Trash2 } from "lucide-react";
import { errorMessage } from "../api";
import { useCategories, useDeleteRecurring, useRecurring, useUpdateRecurring } from "../queries";
import type { Frequency, Kind, RecurringRule } from "../types";
import { FREQUENCIES, cx, formatDate, formatMoney, todayISO } from "../utils";
import { CategoryIcon } from "../icons";
import { EmptyText, ErrorBox, Fab, TagPill, Totals, card, iconBtn, narrowPage } from "../ui";
import Modal from "./Modal";
import TransactionForm from "./TransactionForm";
import { txAmount, txMain, txRight, txRow, txSub, txTime, txTitle } from "./TransactionList";

function describe(rule: RecurringRule): string {
  const f = FREQUENCIES.find((x) => x.value === rule.frequency)?.label.toLowerCase();
  return rule.interval > 1 ? `Every ${rule.interval} ${f}s` : `Every ${f}`;
}

const PER_MONTH: Record<Frequency, number> = { daily: 30.44, weekly: 4.35, monthly: 1, yearly: 1 / 12 };

export default function RecurringView() {
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<RecurringRule | null>(null);

  const rulesQuery = useRecurring();
  const categoriesQuery = useCategories();
  const updateRecurring = useUpdateRecurring();
  const deleteRecurring = useDeleteRecurring();
  const rules = rulesQuery.data ?? [];
  const categories = categoriesQuery.data ?? [];
  const anyError = rulesQuery.error ?? categoriesQuery.error ?? updateRecurring.error ?? deleteRecurring.error;
  const error = anyError ? errorMessage(anyError) : "";

  const stop = (rule: RecurringRule) => {
    if (!window.confirm("Stop this recurring rule? No new transaction will be added. Past ones are kept.")) return;
    updateRecurring.mutate({ id: rule.id, data: { active: false } });
  };
  const resume = (rule: RecurringRule) => {
    if (!window.confirm("Resume this recurring rule? Dates missed while it was stopped are skipped.")) return;
    updateRecurring.mutate({ id: rule.id, data: { active: true } });
  };
  const remove = (rule: RecurringRule) => {
    if (!window.confirm("Delete this recurring rule? Transactions already created are kept.")) return;
    deleteRecurring.mutate(rule.id);
  };

  const monthly = (kind: Kind) =>
    rules
      .filter((r) => r.active && r.kind === kind && (!r.end_date || r.end_date >= todayISO()))
      .reduce((s, r) => s + (Number(r.amount) * PER_MONTH[r.frequency]) / r.interval, 0);

  return (
    <div className={narrowPage}>
      <ErrorBox>{error}</ErrorBox>

      <Totals
        asCard
        items={[
          { label: "Income / month", value: `≈ ${formatMoney(monthly("income"))}`, className: "text-income" },
          { label: "Expense / month", value: `≈ ${formatMoney(monthly("expense"))}`, className: "text-expense" },
        ]}
      />

      <p className="my-3.5 text-center text-[0.85rem] text-muted">
        Rules add a transaction automatically on each due date — rent, salary, subscriptions…
      </p>

      {!categories.length && <EmptyText>Create a category first, then add recurring transactions.</EmptyText>}
      {categories.length > 0 && rules.length === 0 && <EmptyText>No recurring transaction yet.</EmptyText>}

      {rules.length > 0 && (
        <ul className={cx(card, "mb-3.5")}>
          {rules.map((r) => (
            <li key={r.id} className={cx(txRow, "first:border-t-0", !r.active && "opacity-50")}>
              <CategoryIcon icon={r.category_icon} color={r.category_color} size={36} />
              <div className={txMain}>
                <div className={txTitle}>
                  {r.description || r.category_name}
                  {r.tag_name && <TagPill inTitle>{r.tag_name}</TagPill>}
                </div>
                <div className={txSub}>
                  {describe(r)}
                  {r.description && ` · ${r.category_name}`}
                  {r.end_date && ` · until ${formatDate(r.end_date)}`}
                </div>
              </div>
              <div className={txRight}>
                <span className={txAmount(r.kind)}>
                  {r.kind === "expense" ? "-" : "+"}
                  {formatMoney(r.amount)}
                </span>
                <span className={txTime}>
                  {!r.active ? "Stopped" : r.next_date ? `Next ${formatDate(r.next_date)}` : "Finished"}
                </span>
              </div>
              <button className={iconBtn()} onClick={() => setEditing(r)} aria-label="Edit rule" title="Edit">
                <Pencil size={15} />
              </button>
              {!r.active ? (
                <button className={iconBtn()} onClick={() => resume(r)} aria-label="Resume rule" title="Resume">
                  <Play size={14} fill="currentColor" />
                </button>
              ) : r.next_date ? (
                <button className={iconBtn(true)} onClick={() => stop(r)} aria-label="Stop rule" title="Stop">
                  <Square size={14} fill="currentColor" />
                </button>
              ) : (
                <span className="w-8 shrink-0" />
              )}
              <button className={iconBtn(true)} onClick={() => remove(r)} aria-label="Delete rule">
                <Trash2 size={15} />
              </button>
            </li>
          ))}
        </ul>
      )}

      {categories.length > 0 && <Fab onClick={() => setAdding(true)} label="New recurring transaction" />}

      {editing && (
        <Modal title="Edit recurring transaction" onClose={() => setEditing(null)}>
          <TransactionForm categories={categories} rule={editing} onSaved={() => setEditing(null)} />
        </Modal>
      )}

      {adding && (
        <Modal title="New recurring transaction" onClose={() => setAdding(false)}>
          <TransactionForm
            categories={categories}
            defaultDate={todayISO()}
            forceRepeat
            onSaved={() => setAdding(false)}
          />
        </Modal>
      )}
    </div>
  );
}
