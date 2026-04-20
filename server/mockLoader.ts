import { readFileSync, existsSync } from 'fs';
import { parse } from 'csv-parse/sync';
import type { Company, Contact, Connection, TriggerEvent, OutreachSuggestion, Department } from '../src/types/crm';

interface ColumnMapping { [schemaField: string]: string }
interface SourceConfig { file: string; skipLines?: number; columns: ColumnMapping }
interface MappingFile { companies: SourceConfig; contacts: SourceConfig; [key: string]: unknown }

export interface UserProfile {
  firstName: string;
  lastName: string;
  initials: string;
  company: string;
  email?: string;
}

function loadMapping(): MappingFile {
  const path = 'inputs/mapping.json';
  if (!existsSync(path)) {
    return {
      companies: { file: 'scripts/data/companies.csv', columns: {} },
      contacts:  { file: 'scripts/data/contacts.csv',  columns: {} },
    };
  }
  return JSON.parse(readFileSync(path, 'utf-8')) as MappingFile;
}

function parseCSV(file: string, skipLines = 0): Record<string, string>[] {
  if (!existsSync(file)) return [];
  const content = readFileSync(file, 'utf-8');
  return parse(content, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
    from_line: skipLines + 1,
    relax_quotes: true,
    relax_column_count: true,
  });
}

function parseCSVWithMapping(config: SourceConfig): Record<string, string>[] {
  const rawRows = parseCSV(config.file, config.skipLines);
  const hasMapping = Object.keys(config.columns).length > 0;
  if (!hasMapping) return rawRows;
  return rawRows.map(raw => {
    const remapped: Record<string, string> = {};
    for (const [schemaField, sourceCol] of Object.entries(config.columns)) {
      remapped[schemaField] = raw[sourceCol] ?? '';
    }
    for (const [k, v] of Object.entries(raw)) {
      if (!(k in remapped)) remapped[k] = v;
    }
    return remapped;
  });
}

function toCompany(row: Record<string, string>): Company | null {
  if (!row.id || !row.name) return null;
  return {
    id: row.id,
    name: row.name,
    sector: row.sector || 'Gestion de Patrimoine',
    headcount: parseInt(row.headcount) || 3,
    revenueBand: row.revenueBand || 'PME',
    logoPlaceholder: row.logoPlaceholder || row.name.slice(0, 3).toUpperCase(),
    departments: (row.departments || '').split('|').map(s => s.trim()).filter(Boolean) as Department[],
  };
}

function toContact(row: Record<string, string>): Contact | null {
  if (!row.id || !row.firstName || !row.lastName) return null;
  return {
    id: row.id,
    firstName: row.firstName,
    lastName: row.lastName,
    jobTitle: row.jobTitle || '',
    department: (row.department || 'Other') as Contact['department'],
    email: row.email || '',
    linkedinUrl: row.linkedinUrl || '',
    seniorityLevel: (row.seniorityLevel || 'Staff') as Contact['seniorityLevel'],
    relevance: (row.relevance || 'Low') as Contact['relevance'],
    score: parseInt(row.score) || 0,
    isWarm: row.isWarm === 'true' || row.isWarm === '1',
    warmConnection: row.warmConnection || undefined,
    photoUrl: row.photoUrl || undefined,
    companyId: row.companyId || '',
  };
}

function toConnection(row: Record<string, string>): Connection | null {
  if (!row.sourceId || !row.targetId) return null;
  return {
    sourceId: row.sourceId,
    targetId: row.targetId,
    type: (row.type || 'works_with') as Connection['type'],
  };
}

function toTrigger(row: Record<string, string>): TriggerEvent | null {
  if (!row.id || !row.companyId) return null;
  return {
    id: row.id,
    companyId: row.companyId,
    date: row.date || '',
    title: row.title || '',
    description: row.description || '',
    type: (row.type || 'initiative') as TriggerEvent['type'],
  };
}

function toOutreach(row: Record<string, string>): OutreachSuggestion | null {
  if (!row.contactId) return null;
  return {
    contactId: row.contactId,
    channel: (row.channel || 'LinkedIn') as OutreachSuggestion['channel'],
    subject: row.subject || '',
    message: row.message || '',
    priority: parseInt(row.priority) || 99,
  };
}

export interface MockData {
  companies: Company[];
  contacts: Contact[];
  connections: Connection[];
  triggers: TriggerEvent[];
  outreach: OutreachSuggestion[];
  user: UserProfile;
}

let cached: MockData | null = null;

export function loadMockData(): MockData {
  if (cached) return cached;

  const mapping = loadMapping();

  const companies    = parseCSVWithMapping(mapping.companies).map(toCompany).filter((c): c is Company => c !== null);
  const contacts     = parseCSVWithMapping(mapping.contacts).map(toContact).filter((c): c is Contact => c !== null);
  const connections  = parseCSV('scripts/data/connections.csv').map(toConnection).filter((c): c is Connection => c !== null);
  const triggers     = parseCSV('scripts/data/triggers.csv').map(toTrigger).filter((t): t is TriggerEvent => t !== null);
  const outreach     = parseCSV('scripts/data/outreach.csv').map(toOutreach).filter((o): o is OutreachSuggestion => o !== null);

  let user: UserProfile = { firstName: 'CRM', lastName: 'User', initials: 'CU', company: 'Responsage' };
  try {
    const cfg = JSON.parse(readFileSync('scripts/data/config.json', 'utf-8'));
    if (cfg.user) user = cfg.user as UserProfile;
  } catch { /* config.json optional */ }

  console.log(`[mockLoader] ${companies.length} companies, ${contacts.length} contacts, ${connections.length} connections, ${triggers.length} triggers, ${outreach.length} outreach`);
  cached = { companies, contacts, connections, triggers, outreach, user };
  return cached;
}
