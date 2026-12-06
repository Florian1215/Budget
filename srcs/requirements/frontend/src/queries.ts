import { QueryClient, keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, type CategoryInput, type RecurringInput, type TransactionInput, api } from "./api";
import type { DateRange } from "./types";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Data only changes through our own mutations (which update the cache) or when the
      // backend generates due recurring transactions, so a few minutes is plenty.
      staleTime: 5 * 60 * 1000,
      // API errors (4xx/5xx, expired session) won't fix themselves: only retry network failures.
      retry: (count, err) => !(err instanceof ApiError) && count < 2,
    },
  },
});

type TransactionFilters = Partial<DateRange> & { category?: number };

/** Query keys. The first element is the "root", used to invalidate every variant at once. */
export const keys = {
  summary: (range: DateRange) => ["summary", range] as const,
  categories: (range?: DateRange) => ["categories", range ?? null] as const,
  transactions: (filters: TransactionFilters = {}) => ["transactions", filters] as const,
  recurring: () => ["recurring"] as const,
};

type Root = "summary" | "categories" | "transactions" | "recurring";

/**
 * Most data is denormalised (transactions embed their category's name/icon/color, categories carry
 * month totals, the summary sums everything…), so a write usually affects several lists.
 * Invalidation refetches the lists currently on screen right away; the others on their next use.
 */
function useInvalidate() {
  const qc = useQueryClient();
  return (...roots: Root[]) => Promise.all(roots.map((r) => qc.invalidateQueries({ queryKey: [r] })));
}

/* ---------- Reads ---------- */

export const useSummary = (range: DateRange) =>
  useQuery({ queryKey: keys.summary(range), queryFn: () => api.summary(range), placeholderData: keepPreviousData });

/** Without `range`: plain list (no totals). With it: each category carries its total for the range. */
export const useCategories = (range?: DateRange) =>
  useQuery({
    queryKey: keys.categories(range),
    queryFn: () => api.categories(range),
    placeholderData: keepPreviousData,
  });

export const useTransactions = (filters: TransactionFilters) =>
  useQuery({
    queryKey: keys.transactions(filters),
    queryFn: () => api.transactions(filters),
    placeholderData: keepPreviousData,
  });

export const useRecurring = () => useQuery({ queryKey: keys.recurring(), queryFn: api.recurring });

/* ---------- Writes ---------- */

const ALL: Root[] = ["summary", "categories", "transactions", "recurring"];
// Changing a transaction moves totals, summary and (for generated ones) a rule's occurrence count.
const AFTER_TRANSACTION: Root[] = ALL;
// Category name/icon/color/limit show up everywhere; deleting one cascades to its transactions.
const AFTER_CATEGORY: Root[] = ALL;
// Tags live in categories and are shown on transactions and rules.
const AFTER_TAG: Root[] = ["categories", "transactions", "recurring"];
// Creating/updating a rule may generate past-due transactions right away.
const AFTER_RECURRING: Root[] = ALL;

export function useCreateTransaction() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (data: TransactionInput) => api.createTransaction(data),
    onSuccess: () => invalidate(...AFTER_TRANSACTION),
  });
}

export function useUpdateTransaction() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<TransactionInput> }) => api.updateTransaction(id, data),
    onSuccess: () => invalidate(...AFTER_TRANSACTION),
  });
}

export function useDeleteTransaction() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (id: number) => api.deleteTransaction(id),
    onSuccess: () => invalidate(...AFTER_TRANSACTION),
  });
}

export function useSaveCategory() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ id, data }: { id?: number; data: CategoryInput }) =>
      id ? api.updateCategory(id, data) : api.createCategory(data),
    onSuccess: () => invalidate(...AFTER_CATEGORY),
  });
}

export function useDeleteCategory() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (id: number) => api.deleteCategory(id),
    onSuccess: () => invalidate(...AFTER_CATEGORY),
  });
}

export function useCreateTag() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (data: { category: number; name: string }) => api.createTag(data),
    onSuccess: () => invalidate(...AFTER_TAG),
  });
}

export function useDeleteTag() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (id: number) => api.deleteTag(id),
    onSuccess: () => invalidate(...AFTER_TAG),
  });
}

export function useCreateRecurring() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (data: RecurringInput) => api.createRecurring(data),
    onSuccess: () => invalidate(...AFTER_RECURRING),
  });
}

export function useUpdateRecurring() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<RecurringInput> & { active?: boolean } }) =>
      api.updateRecurring(id, data),
    onSuccess: () => invalidate(...AFTER_RECURRING),
  });
}

export function useDeleteRecurring() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (id: number) => api.deleteRecurring(id),
    // Generated transactions are kept, only their link to the rule goes.
    onSuccess: () => invalidate("recurring", "transactions"),
  });
}
