import type { Company, Contact, Connection, TriggerEvent, OutreachSuggestion } from '../src/types/crm';
import { prisma } from './db';
import { loadMockData } from './mockLoader';

export interface Datasource {
  getCompanies(): Promise<Company[]>;
  getCompany(id: string): Promise<Company | null>;
  getContacts(companyId: string): Promise<Contact[]>;
  createContact(data: Omit<Contact, 'id'> & { id?: string }): Promise<Contact>;
  getTriggers(companyId: string): Promise<TriggerEvent[]>;
  getConnections(companyId: string): Promise<Connection[]>;
  getOutreach(companyId: string): Promise<OutreachSuggestion[]>;
}

const dbDatasource: Datasource = {
  getCompanies:  () => prisma.company.findMany({ orderBy: { name: 'asc' } }) as any,
  getCompany:    (id) => prisma.company.findUnique({ where: { id } }) as any,
  getContacts:   (companyId) => prisma.contact.findMany({ where: { companyId }, orderBy: { score: 'desc' } }) as any,
  createContact: (data) => prisma.contact.create({ data }) as any,
  getTriggers:   (companyId) => prisma.triggerEvent.findMany({ where: { companyId }, orderBy: { date: 'desc' } }) as any,
  async getConnections(companyId) {
    const rows = await prisma.contact.findMany({ where: { companyId }, select: { id: true } });
    const ids = rows.map(c => c.id);
    return prisma.connection.findMany({ where: { OR: [{ sourceId: { in: ids } }, { targetId: { in: ids } }] } }) as any;
  },
  async getOutreach(companyId) {
    const rows = await prisma.contact.findMany({ where: { companyId }, select: { id: true } });
    const ids = rows.map(c => c.id);
    return prisma.outreachSuggestion.findMany({ where: { contactId: { in: ids } }, orderBy: { priority: 'asc' } }) as any;
  },
};

const mockDatasource: Datasource = {
  getCompanies:  async () => loadMockData().companies,
  getCompany:    async (id) => loadMockData().companies.find(c => c.id === id) ?? null,
  getContacts:   async (companyId) => loadMockData().contacts.filter(c => c.companyId === companyId).sort((a, b) => b.score - a.score),
  createContact: async (data) => {
    const contact = { id: `mock-${Date.now()}`, ...data } as Contact;
    loadMockData().contacts.push(contact);
    return contact;
  },
  getTriggers:    async (companyId) => loadMockData().triggers.filter(t => t.companyId === companyId),
  getConnections: async (_companyId) => [] as Connection[],
  getOutreach:    async (companyId) => {
    const ids = loadMockData().contacts.filter(c => c.companyId === companyId).map(c => c.id);
    return loadMockData().outreach.filter(o => ids.includes(o.contactId)).sort((a, b) => a.priority - b.priority);
  },
};

const USE_MOCK = process.env.USE_MOCK === 'true';
export const ds: Datasource = USE_MOCK ? mockDatasource : dbDatasource;

console.log(`[datasource] mode: ${USE_MOCK ? 'mock' : 'db'}`);
