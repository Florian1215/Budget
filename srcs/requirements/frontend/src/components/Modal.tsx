import { type ReactNode, useEffect } from "react";
import { X } from "lucide-react";
import { cx } from "../utils";
import { iconBtn } from "../ui";

interface Props {
  title: ReactNode;
  onClose: () => void;
  children: ReactNode;
  headerExtra?: ReactNode;
  wide?: boolean;
}

export default function Modal({ title, onClose, children, headerExtra, wide = false }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div
      className={cx(
        "fixed inset-0 z-50 grid animate-fade place-items-center bg-[rgba(10,10,20,0.4)] p-4",
        "max-sm:items-end max-sm:justify-items-center max-sm:p-0",
      )}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className={cx(
          "max-h-[calc(100vh-32px)] w-full animate-pop overflow-auto rounded-[24px] bg-surface shadow-pop",
          "max-sm:max-h-[92vh] max-sm:animate-sheet max-sm:rounded-b-none",
          wide ? "max-w-[840px]" : "max-w-[470px]",
        )}
        role="dialog"
        aria-modal="true"
      >
        <div className="sticky top-0 z-1 flex items-center justify-between gap-3 bg-surface px-[18px] pt-4 pb-3">
          <h3 className="text-[1.05rem] font-bold">{title}</h3>
          <div className="flex items-center gap-0.5">
            {headerExtra}
            <button className={iconBtn()} onClick={onClose} aria-label="Close">
              <X size={18} />
            </button>
          </div>
        </div>
        <div className="px-[18px] pt-1 pb-5">{children}</div>
      </div>
    </div>
  );
}
