import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { UserProfile } from '@/types/crm';

const FALLBACK: UserProfile = { firstName: 'CRM', lastName: 'User', initials: 'CU', company: 'Responsage' };

export function useCurrentUser(): UserProfile {
  const { data } = useQuery({
    queryKey: ['me'],
    queryFn: api.me,
    staleTime: Infinity,
  });
  return data ?? FALLBACK;
}
