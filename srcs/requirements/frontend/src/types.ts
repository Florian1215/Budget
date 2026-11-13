import "react";

/** Allow CSS custom properties (e.g. `--cat`) in `style` props. */
declare module "react" {
  interface CSSProperties {
    [key: `--${string}`]: string | number | undefined;
  }
}

export type Kind = "income" | "expense";
export type Frequency = "daily" | "weekly" | "monthly" | "yearly";

/** Decimals come from the API as strings ("12.50"). */
export type Decimal = string;
/** "YYYY-MM-DD" */
export type ISODate = string;

export interface User {
  id: number;
  username: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Tag {
  id: number;
  name: string;
}

export interface Category {
  id: number;
  name: string;
  kind: Kind;
  note: string;
  color: string;
  icon: string;
  monthly_limit: Decimal | null;
  tags: Tag[];
  /** Only set when the list is requested with a date range. */
  total: Decimal | null;
  created_at: string;
}

interface CategoryDetails {
  category: number;
  category_name: string;
  category_color: string;
  category_icon: string;
  kind: Kind;
  tag: number | null;
  tag_name: string | null;
  amount: Decimal;
  description: string;
}

export interface Transaction extends CategoryDetails {
  id: number;
  date: ISODate;
  recurring: number | null;
  created_at: string;
}

export interface RecurringRule extends CategoryDetails {
  id: number;
  frequency: Frequency;
  interval: number;
  start_date: ISODate;
  end_date: ISODate | null;
  active: boolean;
  occurrences: number;
  next_date: ISODate | null;
  created_at: string;
}

export interface Summary {
  income: Decimal;
  expense: Decimal;
  balance: Decimal;
  limit: Decimal | null;
}

export interface DateRange {
  start: ISODate;
  end: ISODate;
}
