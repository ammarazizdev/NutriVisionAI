import {QueryClient} from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      retry: (failureCount, error) => {
        // Don't retry client errors (4xx); retry transient failures twice.
        const status = (error as {status?: number} | null)?.status;
        if (status && status >= 400 && status < 500) return false;
        return failureCount < 2;
      },
      refetchOnWindowFocus: false,
    },
    mutations: {retry: 0},
  },
});

/** Central query keys so invalidation stays consistent across features. */
export const queryKeys = {
  profile: ['profile'] as const,
  daily: (day: string) => ['nutrition', 'daily', day] as const,
  weekly: (start: string) => ['nutrition', 'weekly', start] as const,
  monthly: (month: string) => ['nutrition', 'monthly', month] as const,
  meals: (params?: Record<string, unknown>) => ['meals', params ?? {}] as const,
  meal: (id: string) => ['meals', 'detail', id] as const,
  conversations: ['ai', 'conversations'] as const,
  conversation: (id: string) => ['ai', 'conversations', id] as const,
};
