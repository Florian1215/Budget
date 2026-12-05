import { type FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { Gauge, Pencil, Plus, X } from "lucide-react";
import { api, errorMessage } from "../api";
import type { Category, Tag, Transaction } from "../types";
import { cx, defaultDateFor, formatMoney, monthLabel, monthRange } from "../utils";
import { CategoryIcon } from "../icons";
import { ErrorBox, btn, iconBtn, kindColor, linkBtn, sectionHeading } from "../ui";
import Modal from "./Modal";
import CategoryForm from "./CategoryForm";
import LimitBar from "./LimitBar";
import TransactionForm from "./TransactionForm";

/** Panel heading, first thing in its column. */
const heading = cx(sectionHeading, "mt-1.5 mb-2");

interface Props {
  category: Category;
  month: Date;
  onChanged: () => void;
  onClose: () => void;
}

export default function CategoryModal({ category, month, onChanged, onClose }: Props) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [editing, setEditing] = useState(false);
  const [managingTags, setManagingTags] = useState(false);
  const [newTag, setNewTag] = useState("");
  const [error, setError] = useState("");

  const loadTransactions = useCallback(async () => {
    setTransactions(await api.transactions({ ...monthRange(month), category: category.id }));
  }, [category.id, month]);

  useEffect(() => {
    loadTransactions().catch((e) => setError(errorMessage(e)));
  }, [loadTransactions]);

  const refresh = () => {
    loadTransactions();
    onChanged();
  };

  const run = async (fn: () => Promise<void>) => {
    setError("");
    try {
      await fn();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const addTag = (e: FormEvent) => {
    e.preventDefault();
    run(async () => {
      await api.createTag({ category: category.id, name: newTag });
      setNewTag("");
      onChanged();
    });
  };

  const removeTag = (tag: Tag) => {
    if (!window.confirm(`Delete the tag "${tag.name}"? Its transactions are kept, without tag.`)) return;
    run(async () => {
      await api.deleteTag(tag.id);
      refresh();
    });
  };

  const removeCategory = () => {
    if (!window.confirm("Delete this category? All its transactions will be deleted too.")) return;
    run(async () => {
      await api.deleteCategory(category.id);
      onChanged();
      onClose();
    });
  };

  const monthTotal = transactions.reduce((s, t) => s + Number(t.amount), 0);
  const tagTotals = useMemo(() => {
    const totals: Record<number, number> = {};
    transactions.forEach((t) => {
      if (t.tag) totals[t.tag] = (totals[t.tag] || 0) + Number(t.amount);
    });
    return totals;
  }, [transactions]);

  const title = editing ? (
    "Edit category"
  ) : (
    <span className="flex items-center gap-3">
      <CategoryIcon icon={category.icon} color={category.color} size={34} />
      <span>
        <span className="block text-[1.1rem]">{category.name}</span>
        <span className={cx("mt-0.5 block text-[0.8rem] font-semibold", kindColor(category.kind))}>
          {formatMoney(monthTotal)} in {monthLabel(month)}
        </span>
      </span>
    </span>
  );

  return (
    <Modal
      wide={!editing}
      title={title}
      onClose={onClose}
      headerExtra={
        !editing && (
          <button
            className={iconBtn()}
            onClick={() => setEditing(true)}
            aria-label="Edit category"
            title="Edit name, icon, color, limit"
          >
            <Pencil size={16} />
          </button>
        )
      }
    >
      <ErrorBox>{error}</ErrorBox>

      {editing ? (
        <CategoryForm
          category={category}
          onSaved={() => {
            setEditing(false);
            onChanged();
          }}
          onCancel={() => setEditing(false)}
          onDelete={removeCategory}
        />
      ) : (
        <>
          {category.monthly_limit ? (
            <LimitBar spent={monthTotal} limit={category.monthly_limit} month={month} onClick={() => setEditing(true)} />
          ) : (
            category.kind === "expense" && (
              <button
                className={cx(linkBtn, "mb-3.5 inline-flex items-center gap-1.5 text-[0.85rem]")}
                onClick={() => setEditing(true)}
              >
                <Gauge size={15} /> Set a monthly limit
              </button>
            )
          )}

          <div className="grid grid-cols-[1.15fr_1fr] gap-[22px] max-md:grid-cols-1 max-md:gap-0">
            <div className="rounded-[18px] bg-surface-2 px-3.5 pt-1 pb-3.5 [&_:is(input,select,textarea)]:bg-surface">
              <h4 className={heading}>Add {category.kind}</h4>
              <TransactionForm
                key={category.id}
                categories={[category]}
                defaultCategory={category.id}
                lockCategory
                defaultDate={defaultDateFor(month)}
                onSaved={() => {
                  onChanged();
                  onClose();
                }}
              />
            </div>

            <div>
              <div className="flex items-baseline justify-between">
                <h4 className={heading}>Tags</h4>
                {category.tags.length > 0 && (
                  <button className={cx(linkBtn, "text-[0.82rem]")} onClick={() => setManagingTags((v) => !v)}>
                    {managingTags ? "Done" : "Manage"}
                  </button>
                )}
              </div>
              <div className="mb-2.5 flex flex-wrap gap-1.5">
                {category.tags.map((t) => (
                  <span
                    key={t.id}
                    className="inline-flex items-center overflow-hidden rounded-full bg-surface-2 text-[0.82rem] font-semibold text-fg"
                  >
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5">
                      {t.name}
                      {tagTotals[t.id] > 0 && (
                        <span className="font-medium tabular-nums opacity-65">{formatMoney(tagTotals[t.id])}</span>
                      )}
                    </span>
                    {managingTags && (
                      <button
                        className="grid cursor-pointer place-items-center border-none bg-transparent py-0 pr-2.5 pl-0 text-danger"
                        onClick={() => removeTag(t)}
                        aria-label={`Delete tag ${t.name}`}
                      >
                        <X size={12} />
                      </button>
                    )}
                  </span>
                ))}
                {category.tags.length === 0 && <span className="text-[0.82rem] text-muted">No tags yet.</span>}
              </div>
              <form className="flex gap-1.5" onSubmit={addTag}>
                <input
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  placeholder="New tag (e.g. Lunch)"
                  maxLength={50}
                  required
                />
                <button className={cx(btn({ small: true }), "grid place-items-center")} aria-label="Add tag">
                  <Plus size={16} />
                </button>
              </form>
            </div>
          </div>
        </>
      )}
    </Modal>
  );
}
