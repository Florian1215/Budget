import { type ChangeEvent, type FormEvent, useState } from "react";
import { Wallet } from "lucide-react";
import { api, errorMessage } from "../api";
import type { AuthResponse } from "../types";
import { cx } from "../utils";
import { ErrorBox, Optional, btn, field, form as formCls } from "../ui";

type Mode = "login" | "register";

interface Props {
  onAuth: (data: AuthResponse) => void;
}

export default function AuthPage({ onAuth }: Props) {
  const [mode, setMode] = useState<Mode>("login");
  const [form, setForm] = useState({ username: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (k: keyof typeof form) => (e: ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (mode === "register" && form.password !== form.confirm) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const data =
        mode === "login"
          ? await api.login({ username: form.username, password: form.password })
          : await api.register({ username: form.username, email: form.email, password: form.password });
      onAuth(data);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (m: Mode) => {
    setMode(m);
    setError("");
  };

  const tab = (m: Mode, label: string) => (
    <button
      type="button"
      className={cx(
        "cursor-pointer rounded-[9px] border-none p-2 font-semibold",
        mode === m ? "bg-surface text-fg shadow-card" : "bg-transparent text-muted",
      )}
      onClick={() => switchMode(m)}
    >
      {label}
    </button>
  );

  return (
    <div className="grid min-h-screen place-items-center bg-surface-2 p-4">
      <div className="w-full max-w-[390px] rounded-[24px] bg-surface px-[26px] py-8 shadow-pop">
        <div className="mb-[22px] text-center">
          <span className="inline-grid size-14 place-items-center rounded-[18px] bg-highlight text-highlight-fg">
            <Wallet size={28} strokeWidth={2.2} />
          </span>
          <h1 className="mt-3 mb-1 text-[1.7rem] font-bold">Budget</h1>
          <p className="my-[1em] text-muted">Track your income and expenses with ease.</p>
        </div>

        <div className="mb-5 grid grid-cols-2 rounded-[12px] bg-surface-2 p-1">
          {tab("login", "Log in")}
          {tab("register", "Create account")}
        </div>

        <form onSubmit={submit} className={formCls}>
          <label className={field}>
            Username
            <input value={form.username} onChange={set("username")} autoComplete="username" required autoFocus />
          </label>
          {mode === "register" && (
            <label className={field}>
              <span>
                Email <Optional />
              </span>
              <input type="email" value={form.email} onChange={set("email")} autoComplete="email" />
            </label>
          )}
          <label className={field}>
            Password
            <input
              type="password"
              value={form.password}
              onChange={set("password")}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              required
            />
          </label>
          {mode === "register" && (
            <label className={field}>
              Confirm password
              <input type="password" value={form.confirm} onChange={set("confirm")} autoComplete="new-password" required />
            </label>
          )}
          {error && <ErrorBox>{error}</ErrorBox>}
          <button className={btn({ variant: "primary", block: true })} disabled={loading}>
            {loading ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}
          </button>
        </form>
      </div>
    </div>
  );
}
