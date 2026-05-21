import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

export function useAuth() {
  const queryClient = useQueryClient();

  const { data: user, isLoading } = useQuery({
    queryKey: ['me'],
    queryFn: api.me,
    retry: false,
  });

  const login = useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      }).then(r => {
        if (!r.ok) throw new Error('Identifiants incorrects');
        return r.json();
      }),
    onSuccess: () => queryClient.refetchQueries({ queryKey: ['me'] }),
  });

  const logout = useMutation({
    mutationFn: () =>
      fetch('/api/auth/logout', { method: 'POST' }).then(r => r.json()),
    onSuccess: () => queryClient.clear(),
  });

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    logout,
  };
}
