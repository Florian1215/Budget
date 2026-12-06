import { type FormEvent, useState } from "react";
import { errorMessage } from "../api";
import { useSaveCategory } from "../queries";
import type { Category, Kind } from "../types";
import { AMOUNT_INPUT_PROPS, COLORS, cx, normalizeAmount } from "../utils";
import { CATEGORY_ICONS, CategoryIcon } from "../icons";
import { ErrorBox, Optional, btn, field, form, grow } from "../ui";
import Modal from "./Modal";
import { tileBase, tileName, tileTint } from "./Tile";

interface PickerProps {
  value: string;
  onChange: (value: string) => void;
}

export function ColorPicker({ value, onChange }: PickerProps) {
  return (
    <div className="flex flex-wrap gap-2.5">
      {COLORS.map((c) => (
        <button
          type="button"
          key={c}
          className={cx(
            "size-[30px] cursor-pointer rounded-full border-3 border-surface",
            value === c ? "shadow-[0_0_0_2px_var(--text)]" : "shadow-[0_0_0_1px_var(--border)]",
          )}
          style={{ background: c }}
          onClick={() => onChange(c)}
          aria-label={`Color ${c}`}
        />
      ))}
    </div>
  );
}

export function IconPicker({ value, color, onChange }: PickerProps & { color: string }) {
  return (
    <div className="grid max-h-[168px] grid-cols-[repeat(auto-fill,minmax(38px,1fr))] gap-1.5 overflow-y-auto p-0.5">
      {Object.entries(CATEGORY_ICONS).map(([name, Icon]) => (
        <button
          type="button"
          key={name}
          className={cx(
            "grid aspect-square cursor-pointer place-items-center rounded-full border-none transition-colors duration-150",
            value === name
              ? "bg-(--cat) text-white shadow-[0_0_0_3px_color-mix(in_srgb,var(--cat)_30%,transparent)]"
              : "bg-surface-2 text-fg hover:bg-surface-3",
          )}
          style={{ "--cat": color }}
          onClick={() => onChange(name)}
          aria-label={name}
          title={name}
        >
          <Icon size={18} strokeWidth={2.2} />
        </button>
      ))}
    </div>
  );
}

interface Props {
  /** Edit this category… */
  category?: Category;
  /** …or create a new one of this kind. */
  kind?: Kind;
  onSaved: (category: Category) => void;
  onCancel: () => void;
  onDelete?: () => void;
}

/** Create (pass `kind`) or edit (pass `category`) a category. */
export default function CategoryForm({ category, kind, onSaved, onCancel, onDelete }: Props) {
  const editing = Boolean(category);
  const [name, setName] = useState(category?.name ?? "");
  const [icon, setIcon] = useState(category?.icon ?? "tag");
  const [color, setColor] = useState<string>(category?.color ?? (kind === "income" ? COLORS[4] : COLORS[0]));
  const [note, setNote] = useState(category?.note ?? "");
  const [limit, setLimit] = useState(category?.monthly_limit ?? "");
  const isExpense = (category?.kind ?? kind) === "expense";
  const [error, setError] = useState("");
  const saveCategory = useSaveCategory();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const data = { name, icon, color, monthly_limit: isExpense && limit !== "" ? limit : null };
      const saved = await saveCategory.mutateAsync(
        category ? { id: category.id, data } : { data: { ...data, note, kind } },
      );
      onSaved(saved);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <form className={form} onSubmit={submit}>
      <div className="flex items-end gap-4">
        <div
          className={cx(tileBase, tileTint, "min-h-[100px] w-[92px] cursor-default justify-center")}
          style={{ "--cat": color }}
        >
          <span className={tileName}>{name || "Name"}</span>
          <CategoryIcon icon={icon} color={color} size={36} />
        </div>
        <label className={cx(field, grow)}>
          Name
          <input value={name} onChange={(e) => setName(e.target.value)} required autoFocus maxLength={100} />
        </label>
      </div>

      <div className={field}>
        <span>Icon</span>
        <IconPicker value={icon} color={color} onChange={setIcon} />
      </div>

      <div className={field}>
        <span>Color</span>
        <ColorPicker value={color} onChange={setColor} />
      </div>

      {isExpense && (
        <label className={field}>
          <span>
            Monthly limit <Optional />
          </span>
          <input
            {...AMOUNT_INPUT_PROPS}
            value={limit}
            onChange={(e) => setLimit(normalizeAmount(e.target.value))}
            placeholder="No limit"
          />
        </label>
      )}

      {!editing && (
        <label className={field}>
          <span>
            Note <Optional />
          </span>
          <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} />
        </label>
      )}

      <ErrorBox>{error}</ErrorBox>
      <div className="flex flex-wrap justify-end gap-2">
        {onDelete && (
          <button type="button" className={btn({ variant: "danger" })} onClick={onDelete}>
            Delete
          </button>
        )}
        <button type="button" className={btn({ variant: "ghost" })} onClick={onCancel}>
          Cancel
        </button>
        <button className={btn({ variant: "primary" })} disabled={saveCategory.isPending}>
          {editing ? "Save" : "Create"}
        </button>
      </div>
    </form>
  );
}

interface NewCategoryModalProps {
  kind: Kind;
  onClose: () => void;
  onSaved: (category: Category) => void;
}

export function NewCategoryModal({ kind, onClose, onSaved }: NewCategoryModalProps) {
  return (
    <Modal title={`New ${kind} category`} onClose={onClose}>
      <CategoryForm kind={kind} onSaved={onSaved} onCancel={onClose} />
    </Modal>
  );
}
