import 'dotenv/config';
import { parse } from 'csv-parse/sync';
import { readFileSync } from 'fs';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const prisma = new PrismaClient();

const CompanyRowSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  sector: z.string().min(1),
  headcount: z.coerce.number().int().positive(),
  revenueBand: z.string().min(1),
  logoPlaceholder: z.string().min(1),
  departments: z.preprocess(
    v => typeof v === 'string' ? v.split('|').map((s: string) => s.trim()).filter(Boolean) : v,
    z.array(z.enum(['HR', 'Legal', 'RSE', 'C-Suite', 'Management', 'Other']))
  ),
});

const ContactRowSchema = z.object({
  id: z.string().min(1),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  jobTitle: z.string().min(1),
  department: z.enum(['HR', 'Legal', 'RSE', 'C-Suite', 'Management', 'Other']),
  email: z.string().email(),
  linkedinUrl: z.string().url().or(z.literal('')),
  seniorityLevel: z.enum(['C-Suite', 'VP', 'Director', 'Manager', 'Staff']),
  relevance: z.enum(['High', 'Medium', 'Low']),
  score: z.coerce.number().int().min(0).max(100),
  isWarm: z.preprocess(v => v === 'true' || v === '1' || v === true, z.boolean()),
  companyId: z.string().min(1),
  warmConnection: z.string().optional().default(''),
  photoUrl: z.string().url().or(z.literal('')).optional().default(''),
});

type ParseError = { line: number; file: string; message: string };

function parseCSV(filePath: string): Record<string, string>[] {
  const content = readFileSync(filePath, 'utf-8');
  return parse(content, { columns: true, skip_empty_lines: true, trim: true });
}

async function seedCompanies(filePath: string) {
  const rows = parseCSV(filePath);
  let inserted = 0, updated = 0;
  const errors: ParseError[] = [];

  for (let i = 0; i < rows.length; i++) {
    const result = CompanyRowSchema.safeParse(rows[i]);
    if (!result.success) {
      errors.push({ line: i + 2, file: filePath, message: result.error.issues.map(e => `${e.path.join('.')}: ${e.message}`).join(', ') });
      continue;
    }
    const { id, ...data } = result.data;
    const existing = await prisma.company.findUnique({ where: { id } });
    await prisma.company.upsert({ where: { id }, create: { id, ...data }, update: data });
    existing ? updated++ : inserted++;
  }
  return { inserted, updated, errors };
}

async function seedContacts(filePath: string) {
  const rows = parseCSV(filePath);
  let inserted = 0, updated = 0;
  const errors: ParseError[] = [];

  for (let i = 0; i < rows.length; i++) {
    const result = ContactRowSchema.safeParse(rows[i]);
    if (!result.success) {
      errors.push({ line: i + 2, file: filePath, message: result.error.issues.map(e => `${e.path.join('.')}: ${e.message}`).join(', ') });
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

async function main() {
  const args = process.argv.slice(2);
  const companiesFile = args.find(a => a.startsWith('--companies='))?.split('=')[1] ?? 'scripts/data/companies.csv';
  const contactsFile = args.find(a => a.startsWith('--contacts='))?.split('=')[1] ?? 'scripts/data/contacts.csv';

  console.log('Seeding companies...');
  const compResult = await seedCompanies(companiesFile);
  console.log(`✓ Companies: ${compResult.inserted} insérées, ${compResult.updated} mises à jour`);

  console.log('Seeding contacts...');
  const contResult = await seedContacts(contactsFile);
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
