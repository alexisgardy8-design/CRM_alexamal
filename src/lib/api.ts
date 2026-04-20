import type { Company, Contact, TriggerEvent, Connection, OutreachSuggestion, UserProfile } from '@/types/crm';

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`/api${path}`);
  if (!res.ok) throw new Error(`API ${res.status}: ${res.statusText}`);
  return res.json() as Promise<T>;
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`/api${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`API ${res.status}: ${res.statusText}`);
  return res.json() as Promise<T>;
}

export const api = {
  me: () => get<UserProfile>('/me'),
  companies: {
    list: () => get<Company[]>('/companies'),
    getById: (id: string) => get<Company>(`/companies/${id}`),
  },
  contacts: {
    listByCompany: (companyId: string) => get<Contact[]>(`/companies/${companyId}/contacts`),
    create: (contact: Omit<Contact, 'id'> & { id?: string }) => post<Contact>('/contacts', contact),
  },
  triggers: {
    listByCompany: (companyId: string) => get<TriggerEvent[]>(`/companies/${companyId}/triggers`),
  },
  connections: {
    listByCompany: (companyId: string) => get<Connection[]>(`/companies/${companyId}/connections`),
  },
  outreach: {
    listByCompany: (companyId: string) => get<OutreachSuggestion[]>(`/companies/${companyId}/outreach`),
  },
};
