import { useCallback, useEffect, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, LayoutGrid, type LucideIcon, Repeat, Settings } from "lucide-react";
import { api, getToken, setToken, setUnauthorizedHandler } from "./api";
import { queryClient } from "./queries";
import type { User } from "./types";
import { addMonths, cx, getCurrency, relativeMonthLabel, saveCurrency, startOfMonth } from "./utils";
import { iconBtn } from "./ui";
import AuthPage from "./components/AuthPage";
import Dashboard from "./components/Dashboard";
import CalendarView from "./components/CalendarView";
import RecurringView from "./components/RecurringView";
import SettingsView from "./components/SettingsView";

type ViewId = "home" | "transactions" | "recurring" | "settings";

const VIEWS: { id: ViewId; label: string; Icon: LucideIcon }[] = [
  { id: "home", label: "Home", Icon: LayoutGrid },
  { id: "transactions", label: "Transactions", Icon: CalendarDays },
  { id: "recurring", label: "Recurring", Icon: Repeat },
  { id: "settings", label: "Settings", Icon: Settings },
];

const monthLabelCls =
  "min-w-[120px] rounded-[8px] border-none bg-transparent px-2 py-1 text-center text-[1.02rem] font-bold max-sm:min-w-[100px] max-sm:text-[0.95rem]";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(Boolean(getToken()));
  const [view, setView] = useState<ViewId>("home");
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [currency, setCurrency] = useState(getCurrency);

  const signOut = useCallback(() => {
    setToken(null);
    // Don't let the next account see this one's cached data.
    queryClient.clear();
    setUser(null);
    setView("home");
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(signOut);
    if (!getToken()) return;
    api
      .me()
      .then(setUser)
      .catch(signOut)
      .finally(() => setChecking(false));
  }, [signOut]);

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch {
      /* token may already be invalid */
    }
    signOut();
  };

  const changeCurrency = (c: string) => {
    saveCurrency(c);
    setCurrency(c);
  };

  if (checking) return <div className="grid min-h-screen place-items-center text-muted">Loading…</div>;
  if (!user)
    return (
      <AuthPage
        onAuth={({ token, user }) => {
          setToken(token);
          setUser(user);
        }}
      />
    );

  const showMonth = view === "home" || view === "transactions";
  const title = VIEWS.find((v) => v.id === view)!.label;

  return (
    <div className="min-h-screen pb-[110px]">
      <header className="mx-auto grid max-w-[900px] grid-cols-[1fr_auto_1fr] items-center px-5 pt-3.5 pb-1.5 max-sm:px-3.5 max-sm:pt-3 max-sm:pb-1">
        <div />
        <div className="flex items-center gap-0.5">
          {showMonth ? (
            <>
              <button className={iconBtn()} onClick={() => setMonth((m) => addMonths(m, -1))} aria-label="Previous month">
                <ChevronLeft size={18} />
              </button>
              <button
                className={cx(monthLabelCls, "cursor-pointer hover:bg-surface-2")}
                onClick={() => setMonth(startOfMonth(new Date()))}
                title="Back to this month"
              >
                {relativeMonthLabel(month)}
              </button>
              <button className={iconBtn()} onClick={() => setMonth((m) => addMonths(m, 1))} aria-label="Next month">
                <ChevronRight size={18} />
              </button>
            </>
          ) : (
            <span className={monthLabelCls}>{title}</span>
          )}
        </div>
        <div className="justify-self-end" />
      </header>

      <main className="mx-auto max-w-[900px] px-5 pt-2.5 pb-6 max-sm:px-3.5 max-sm:pt-2" key={currency}>
        {view === "home" && <Dashboard month={month} />}
        {view === "transactions" && <CalendarView month={month} />}
        {view === "recurring" && <RecurringView />}
        {view === "settings" && (
          <SettingsView user={user} currency={currency} onCurrency={changeCurrency} onLogout={handleLogout} />
        )}
      </main>

      <nav
        className={cx(
          "fixed bottom-[max(16px,env(safe-area-inset-bottom))] left-1/2 z-40 flex -translate-x-1/2 gap-1 p-1.5",
          "rounded-[24px] border border-line bg-[color-mix(in_srgb,var(--surface)_82%,transparent)] shadow-pop",
          "backdrop-blur-[16px] backdrop-saturate-[1.6]",
          "max-sm:right-3 max-sm:left-3 max-sm:translate-x-0 max-sm:justify-around",
        )}
        aria-label="Main navigation"
      >
        {VIEWS.map(({ id, label, Icon }) => {
          const active = view === id;
          return (
            <button
              key={id}
              className={cx(
                "flex min-w-[76px] cursor-pointer flex-col items-center gap-[3px] rounded-[18px] border-none px-2 py-1.5",
                "text-[0.68rem] font-semibold max-sm:min-w-0 max-sm:flex-1",
                active ? "bg-surface-2 text-fg" : "bg-transparent text-muted hover:text-fg",
              )}
              onClick={() => setView(id)}
            >
              <span
                className={cx(
                  "grid h-[26px] w-[30px] place-items-center rounded-[8px]",
                  active ? "bg-highlight text-highlight-fg" : "bg-surface-3",
                )}
              >
                <Icon size={18} strokeWidth={2.2} />
              </span>
              <span>{label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
