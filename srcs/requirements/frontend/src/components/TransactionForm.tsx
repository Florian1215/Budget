import { type FormEvent, useState } from "react";
import { errorMessage } from "../api";
import { useCreateRecurring, useCreateTransaction, useUpdateRecurring, useUpdateTransaction } from "../queries";
import type { Category, Frequency, ISODate, RecurringRule, Transaction } from "../types";
import { AMOUNT_INPUT_PROPS, FREQUENCIES, categoryOptions, cx, normalizeAmount } from "../utils";
import { ErrorBox, Optional, btn, field, form, grow } from "../ui";

interface Props {
  /** Full category objects (with their `tags`). */
  categories: Category[];
  defaultCategory?: number;
  /** Hide the category picker (used inside a category popup). */
  lockCategory?: boolean;
  defaultDate?: ISODate;
  onSaved?: () => void;
  submitLabel?: string;
  forceRepeat?: boolean;
  /** Edit this transaction instead of creating one. */
  transaction?: Transaction | null;
  /** Edit this recurring rule instead of creating one. */
  rule?: RecurringRule | null;
}

/** Add a transaction (or a recurring rule when "Repeat" is checked), or edit `transaction` / `rule` when given. */
export default function TransactionForm({
  categories,
  defaultCategory,
  lockCategory = false,
  defaultDate = "",
  onSaved,
  submitLabel = "Save",
  forceRepeat = false,
  transaction = null,
  rule = null,
}: Props) {
  const source = transaction ?? rule;
  const [category, setCategory] = useState<number | null>(
    source?.category ?? defaultCategory ?? categoryOptions(categories)[0]?.id ?? null,
  );
  const [tag, setTag] = useState<number | null>(source?.tag ?? null);
  const [amount, setAmount] = useState(source?.amount ?? "");
  const [date, setDate] = useState(transaction?.date ?? rule?.start_date ?? defaultDate);
  const [description, setDescription] = useState(source?.description ?? "");
  const [repeat, setRepeat] = useState(forceRepeat || rule !== null);
  const [frequency, setFrequency] = useState<Frequency>(rule?.frequency ?? "monthly");
  const [every, setEvery] = useState(String(rule?.interval ?? 1));
  const [endDate, setEndDate] = useState(rule?.end_date ?? "");
  // Once a rule has generated transactions its schedule is fixed (the backend refuses changes).
  const scheduleLocked = (rule?.occurrences ?? 0) > 0;
  const [error, setError] = useState("");
  const createTransaction = useCreateTransaction();
  const updateTransaction = useUpdateTransaction();
  const createRecurring = useCreateRecurring();
  const updateRecurring = useUpdateRecurring();
  const saving =
    createTransaction.isPending || updateTransaction.isPending || createRecurring.isPending || updateRecurring.isPending;

  const tags = categories.find((c) => c.id === category)?.tags || [];
  const options = categoryOptions(categories);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (category === null) return;
    setError("");
    try {
      if (transaction) {
        await updateTransaction.mutateAsync({ id: transaction.id, data: { category, tag, amount, date, description } });
        onSaved?.();
        return;
      }
      if (rule) {
        const schedule = scheduleLocked
          ? {}
          : { frequency, interval: Number(every) || 1, start_date: date };
        await updateRecurring.mutateAsync({
          id: rule.id,
          data: { category, tag, amount, description, end_date: endDate || null, ...schedule },
        });
        onSaved?.();
        return;
      }
      if (repeat) {
        await createRecurring.mutateAsync({
          category,
          tag,
          amount,
          description,
          frequency,
          interval: Number(every) || 1,
          start_date: date,
          end_date: endDate || null,
        });
      } else {
        await createTransaction.mutateAsync({ category, tag, amount, date, description });
      }
      setAmount("");
      setDescription("");
      setTag(null);
      setRepeat(forceRepeat);
      setEndDate("");
      onSaved?.();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <form className={form} onSubmit={submit}>
      <div className="flex flex-wrap gap-2.5">
        <label className={cx(field, grow)}>
          Amount
          <input
            {...AMOUNT_INPUT_PROPS}
            value={amount}
            onChange={(e) => setAmount(normalizeAmount(e.target.value))}
            required
            autoFocus
            placeholder="0.00"
            className="px-3.5 py-2.5 text-[1.4rem] font-bold"
          />
        </label>
        <label className={cx(field, grow)}>
          {repeat ? "Start date" : "Date"}
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
            disabled={scheduleLocked}
          />
        </label>
      </div>

      {!lockCategory && (
        <label className={field}>
          Category
          <select
            value={category ?? ""}
            onChange={(e) => {
              setCategory(Number(e.target.value));
              setTag(null);
            }}
          >
            {(["Expenses", "Income"] as const).map((group) => {
              const items = options.filter((o) => o.group === group);
              return (
                items.length > 0 && (
                  <optgroup key={group} label={group}>
                    {items.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.label}
                      </option>
                    ))}
                  </optgroup>
                )
              );
            })}
          </select>
        </label>
      )}

      {tags.length > 0 && (
        <div className={field}>
          <span>Tag</span>
          <div className="flex flex-wrap gap-1.5">
            {tags.map((t) => (
              <button
                type="button"
                key={t.id}
                className={cx(
                  "cursor-pointer rounded-full border-none px-3 py-1.5 text-[0.82rem] font-semibold transition-colors duration-150",
                  tag === t.id ? "bg-highlight text-highlight-fg" : "bg-surface-2 text-fg hover:bg-surface-3",
                )}
                onClick={() => setTag((cur) => (cur === t.id ? null : t.id))}
              >
                {t.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <label className={field}>
        <span>
          Description <Optional />
        </span>
        <input value={description} onChange={(e) => setDescription(e.target.value)} maxLength={255} />
      </label>

      {!forceRepeat && !transaction && !rule && (
        <label className="flex cursor-pointer flex-row items-center gap-2 text-[0.82rem] font-medium text-fg">
          <input type="checkbox" checked={repeat} onChange={(e) => setRepeat(e.target.checked)} />
          Repeat automatically
        </label>
      )}
      {repeat && (
        <div className="flex flex-wrap gap-2.5">
          <label className={field}>
            Every
            <input
              type="number"
              min="1"
              value={every}
              onChange={(e) => setEvery(e.target.value)}
              className="w-[72px]"
              disabled={scheduleLocked}
            />
          </label>
          <label className={cx(field, grow)}>
            Period
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as Frequency)}
              disabled={scheduleLocked}
            >
              {FREQUENCIES.map((f) => (
                <option key={f.value} value={f.value}>
                  {`${f.label}${Number(every) > 1 ? "s" : ""}`}
                </option>
              ))}
            </select>
          </label>
          <label className={cx(field, grow)}>
            <span>
              Until <Optional />
            </span>
            <input type="date" value={endDate} min={date} onChange={(e) => setEndDate(e.target.value)} />
          </label>
        </div>
      )}
      {scheduleLocked && (
        <p className="-mt-1.5 text-[0.78rem] text-muted">
          The start date and period can't change once transactions have been created. Changes apply to the next ones.
        </p>
      )}

      <ErrorBox>{error}</ErrorBox>
      <button className={btn({ variant: "primary", block: true })} disabled={saving || category === null}>
        {rule ? "Save" : repeat ? "Add recurring" : submitLabel}
      </button>
    </form>
  );
}
