import { LogOut } from "lucide-react";
import type { User } from "../types";
import { CURRENCIES, cx } from "../utils";
import { card, groupRow, narrowPage, sectionHeading } from "../ui";

interface Props {
  user: User;
  currency: string;
  onCurrency: (currency: string) => void;
  onLogout: () => void;
}

const title = cx(sectionHeading, "mx-1 mt-[22px] mb-2");
const group = cx(card, "mb-3.5");

export default function SettingsView({ user, currency, onCurrency, onLogout }: Props) {
  return (
    <div className={narrowPage}>
      <h3 className={title}>Account</h3>
      <div className={group}>
        <div className={groupRow()}>
          <span>Username</span>
          <span className="text-muted">{user.username}</span>
        </div>
        {user.email && (
          <div className={groupRow()}>
            <span>Email</span>
            <span className="text-muted">{user.email}</span>
          </div>
        )}
      </div>

      <h3 className={title}>Preferences</h3>
      <div className={group}>
        <label className={groupRow()}>
          <span>Currency</span>
          <select
            className="w-auto bg-transparent px-2 py-1 text-muted focus:bg-surface"
            value={currency}
            onChange={(e) => onCurrency(e.target.value)}
          >
            {CURRENCIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <div className={groupRow()}>
          <span>Appearance</span>
          <span className="text-muted">Follows your system</span>
        </div>
      </div>

      <div className={group}>
        <button className={groupRow("danger")} onClick={onLogout}>
          <span>Log out</span>
          <LogOut size={18} />
        </button>
      </div>
    </div>
  );
}
