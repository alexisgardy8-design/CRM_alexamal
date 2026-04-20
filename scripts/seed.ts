import 'dotenv/config';
import { parse } from 'csv-parse/sync';
import { readFileSync, existsSync } from 'fs';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const prisma = new PrismaClient();

/* ── Load mapping.json ──────────────────────────────────────── */

interface ColumnMapping { [schemaField: string]: string }

interface SourceConfig {
  file: string;
  skipLines?: number;
  columns: ColumnMapping;
}

interface MappingFile {
  companies: SourceConfig;
  contacts: SourceConfig;
  [key: string]: unknown;
}

function loadMapping(): MappingFile {
  const path = 'inputs/mapping.json';
  if (!existsSync(path)) {
    console.warn('[seed] inputs/mapping.json not found — using default scripts/data/ paths');
    return {
      companies: { file: 'scripts/data/companies.csv', columns: {} },
      contacts:  { file: 'scripts/data/contacts.csv',  columns: {} },
    };
  }
  return JSON.parse(readFileSync(path, 'utf-8')) as MappingFile;
}

/* ── CSV parser with column remapping ───────────────────────── */

function parseCSV(config: SourceConfig): Record<string, string>[] {
  const content = readFileSync(config.file, 'utf-8');
  const fromLine = (config.skipLines ?? 0) + 1;
  const rawRows: Record<string, string>[] = parse(content, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
    from_line: fromLine,
    relax_quotes: true,
    relax_column_count: true,
  });

  // If no column mapping defined (empty object), return rows as-is
  const hasMapping = Object.keys(config.columns).length > 0;
  if (!hasMapping) return rawRows;

  // Remap: build rows using schema field names, reading from source column names
  return rawRows.map(raw => {
    const remapped: Record<string, string> = {};
    for (const [schemaField, sourceCol] of Object.entries(config.columns)) {
      remapped[schemaField] = raw[sourceCol] ?? '';
    }
    // Pass through any fields not in mapping (e.g. already-named fields)
    for (const [k, v] of Object.entries(raw)) {
      if (!(k in remapped)) remapped[k] = v;
    }
    return remapped;
  });
}

/* ── Zod schemas ────────────────────────────────────────────── */

const CompanyRowSchema = z.object({
  id:              z.string().min(1),
  name:            z.string().min(1),
  sector:          z.string().min(1),
  headcount:       z.coerce.number().int().positive(),
  revenueBand:     z.string().min(1),
  logoPlaceholder: z.string().min(1),
  departments:     z.preprocess(
    v => typeof v === 'string' ? v.split('|').map((s: string) => s.trim()).filter(Boolean) : v,
    z.array(z.enum(['HR', 'Legal', 'RSE', 'C-Suite', 'Management', 'Other']))
  ),
});

const ContactRowSchema = z.object({
  id:             z.string().min(1),
  firstName:      z.string().min(1),
  lastName:       z.string().min(1),
  jobTitle:       z.string().min(1),
  department:     z.enum(['HR', 'Legal', 'RSE', 'C-Suite', 'Management', 'Other']),
  email:          z.string().email(),
  linkedinUrl:    z.string().url().or(z.literal('')),
  seniorityLevel: z.enum(['C-Suite', 'VP', 'Director', 'Manager', 'Staff']),
  relevance:      z.enum(['High', 'Medium', 'Low']),
  score:          z.coerce.number().int().min(0).max(100),
  isWarm:         z.preprocess(v => v === 'true' || v === '1' || v === true, z.boolean()),
  companyId:      z.string().min(1),
  warmConnection: z.string().optional().default(''),
  photoUrl:       z.string().url().or(z.literal('')).optional().default(''),
});

type ParseError = { line: number; file: string; message: string };

/* ── Seeders ────────────────────────────────────────────────── */

async function seedCompanies(config: SourceConfig) {
  const rows = parseCSV(config);
  let inserted = 0, updated = 0;
  const errors: ParseError[] = [];

  for (let i = 0; i < rows.length; i++) {
    const result = CompanyRowSchema.safeParse(rows[i]);
    if (!result.success) {
      errors.push({ line: i + 2, file: config.file, message: result.error.issues.map(e => `${e.path.join('.')}: ${e.message}`).join(', ') });
      continue;
    }
    const { id, ...data } = result.data;
    const existing = await prisma.company.findUnique({ where: { id } });
    await prisma.company.upsert({ where: { id }, create: { id, ...data }, update: data });
    existing ? updated++ : inserted++;
  }
  return { inserted, updated, errors };
}

async function seedContacts(config: SourceConfig) {
  const rows = parseCSV(config);
  let inserted = 0, updated = 0;
  const errors: ParseError[] = [];

  for (let i = 0; i < rows.length; i++) {
    const result = ContactRowSchema.safeParse(rows[i]);
    if (!result.success) {
      errors.push({ line: i + 2, file: config.file, message: result.error.issues.map(e => `${e.path.join('.')}: ${e.message}`).join(', ') });
      continue;
    }
    const { id, warmConnection, photoUrl, ...data } = result.data;
    const existing = await prisma.contact.findUnique({ where: { id } });
    const payload = { ...data, warmConnection: warmConnection || null, photoUrl: photoUrl || null };
    await prisma.contact.upsert({ where: { id }, create: { id, ...payload }, update: payload });
    existing ? updated++ : inserted++;
  }
  return { inserted, updated, errors };
}

/* ── Main ───────────────────────────────────────────────────── */

async function main() {
  const mapping = loadMapping();

  // CLI overrides: --companies=path --contacts=path
  const args = process.argv.slice(2);
  const companiesOverride = args.find(a => a.startsWith('--companies='))?.split('=')[1];
  const contactsOverride  = args.find(a => a.startsWith('--contacts='))?.split('=')[1];

  const companiesConfig: SourceConfig = companiesOverride
    ? { ...mapping.companies, file: companiesOverride }
    : mapping.companies;

  const contactsConfig: SourceConfig = contactsOverride
    ? { ...mapping.contacts, file: contactsOverride }
    : mapping.contacts;

  console.log(`Seeding companies from ${companiesConfig.file}...`);
  const compResult = await seedCompanies(companiesConfig);
  console.log(`✓ Companies: ${compResult.inserted} insérées, ${compResult.updated} mises à jour`);

  console.log(`Seeding contacts from ${contactsConfig.file}...`);
  const contResult = await seedContacts(contactsConfig);
  console.log(`✓ Contacts: ${contResult.inserted} insérés, ${contResult.updated} mis à jour`);

  const allErrors = [...compResult.errors, ...contResult.errors];
  if (allErrors.length > 0) {
    console.log(`\n✗ Erreurs (${allErrors.length}):`);
    allErrors.forEach(e => console.log(`  - Ligne ${e.line} (${e.file}): ${e.message}`));
  } else {
    console.log('\n✓ Aucune erreur de validation.');
  }

  await prisma.$disconnect();
}

main().catch(async e => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
