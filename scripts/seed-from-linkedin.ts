/**
 * Seed contacts from LinkedIn exports:
 *   inputs/Connections.csv      → direct connections (isWarm, connectedOn)
 *   inputs/messages.csv         → message counts per contact (connection strength)
 *   inputs/Linkedin Louis pour Amalric.xlsx → prospect list with company/title data
 *
 * Score de connexion (0–100) :
 *   - Contact dans Connections.csv → +40 (connexion directe)
 *   - Nb messages échangés: 1-2 → +10, 3-5 → +20, 6+ → +30
 *   - Connexion récente (< 1 an) → +10
 *   - Poste senior (Director, VP, C-Suite) → +20
 *   - Poste décisionnel RH/Legal/RSE → +10
 */

import 'dotenv/config';
import { parse } from 'csv-parse/sync';
import { readFileSync } from 'fs';
import * as XLSX from 'xlsx';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/* ── helpers ─────────────────────────────────────────────── */

function readCSV(path: string, fromLine = 1): Record<string, string>[] {
  const content = readFileSync(path, 'utf-8');
  return parse(content, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
    from_line: fromLine,
    relax_quotes: true,
    relax_column_count: true,
  });
}

function normalizeLinkedInUrl(url: string): string {
  return url.replace(/\/$/, '').toLowerCase();
}

function slugify(firstName: string, lastName: string): string {
  return `${firstName}-${lastName}`.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-');
}

function guessDepartment(jobTitle: string): string {
  const t = jobTitle.toLowerCase();
  if (/rh|drh|rse|hrd|hr|ressources humaines|talent|people|workforce/.test(t)) return 'HR';
  if (/juridique|legal|droit|compliance|conformit|avocat|counsel/.test(t)) return 'Legal';
  if (/rse|csr|développement durable|sustainability|esg/.test(t)) return 'RSE';
  if (/ceo|coo|cfo|cmo|cto|chief|directeur général|dg|pdg|president/.test(t)) return 'C-Suite';
  if (/directeur|director|manager|responsable|head of|vp|vice.prési/.test(t)) return 'Management';
  return 'Other';
}

function guessSeniority(jobTitle: string): string {
  const t = jobTitle.toLowerCase();
  if (/ceo|coo|cfo|cmo|cto|chief|pdg|dg|directeur général|président/.test(t)) return 'C-Suite';
  if (/\bvp\b|vice.prési|vice president/.test(t)) return 'VP';
  if (/directeur|director|head of/.test(t)) return 'Director';
  if (/manager|responsable|lead|chef de/.test(t)) return 'Manager';
  return 'Staff';
}

function guessRelevance(dept: string, seniority: string): string {
  if (['HR', 'Legal', 'RSE'].includes(dept) && ['C-Suite', 'VP', 'Director'].includes(seniority)) return 'High';
  if (['HR', 'Legal', 'RSE'].includes(dept) || ['C-Suite', 'VP'].includes(seniority)) return 'Medium';
  return 'Low';
}

/* ── parse Connections.csv ────────────────────────────────── */
// LinkedIn exports have a 2-line note header before the real CSV header

function parseConnections(): Map<string, { connectedOn: Date; url: string }> {
  const rows = readCSV('inputs/Connections.csv', 3); // skip 2-line note
  const map = new Map<string, { connectedOn: Date; url: string }>();

  for (const r of rows) {
    const url = normalizeLinkedInUrl(r['URL'] ?? '');
    const rawDate = r['Connected On'] ?? '';
    const connectedOn = new Date(rawDate);
    if (url) map.set(url, { connectedOn: isNaN(connectedOn.getTime()) ? new Date() : connectedOn, url });
  }
  return map;
}

/* ── parse messages.csv ───────────────────────────────────── */

function parseMessageCounts(): Map<string, number> {
  const rows = readCSV('inputs/messages.csv');
  const counts = new Map<string, number>();

  for (const r of rows) {
    // count messages sent TO external people (not from Alexis)
    const urls = (r['RECIPIENT PROFILE URLS'] ?? '').split('|');
    for (const u of urls) {
      const url = normalizeLinkedInUrl(u.trim());
      if (url && !url.includes('alexis-gardy')) {
        counts.set(url, (counts.get(url) ?? 0) + 1);
      }
    }
    const senderUrl = normalizeLinkedInUrl(r['SENDER PROFILE URL'] ?? '');
    if (senderUrl && !senderUrl.includes('alexis-gardy')) {
      counts.set(senderUrl, (counts.get(senderUrl) ?? 0) + 1);
    }
  }
  return counts;
}

/* ── score calculation ────────────────────────────────────── */

function computeScore(params: {
  isDirectConnection: boolean;
  connectedOn?: Date;
  messageCount: number;
  dept: string;
  seniority: string;
}): number {
  let score = 0;
  const now = new Date();

  if (params.isDirectConnection) {
    score += 40;
    if (params.connectedOn) {
      const monthsAgo = (now.getTime() - params.connectedOn.getTime()) / (1000 * 60 * 60 * 24 * 30);
      if (monthsAgo < 12) score += 10;
    }
  }

  const msgs = params.messageCount;
  if (msgs >= 6)      score += 30;
  else if (msgs >= 3) score += 20;
  else if (msgs >= 1) score += 10;

  if (['C-Suite', 'VP', 'Director'].includes(params.seniority)) score += 20;
  if (['HR', 'Legal', 'RSE'].includes(params.dept)) score += 10;

  return Math.min(100, score);
}

/* ── parse xlsx ───────────────────────────────────────────── */

interface ProspectRow {
  firstName: string;
  lastName: string;
  jobTitle: string;
  company: string;
  linkedinUrl: string;
  email: string;
}

function parseXlsx(): ProspectRow[] {
  const wb = XLSX.readFile('inputs/Linkedin Louis pour Amalric.xlsx');
  const sheet = wb.Sheets[wb.SheetNames[0]];
  const rows: Record<string, string>[] = XLSX.utils.sheet_to_json(sheet, { defval: '' });

  return rows.map(r => {
    // Try common column name variants
    const firstName = String(r['First Name'] ?? r['Prénom'] ?? r['firstName'] ?? '').trim();
    const lastName  = String(r['Last Name']  ?? r['Nom']    ?? r['lastName']  ?? '').trim();
    const jobTitle  = String(r['Position']   ?? r['Titre']  ?? r['jobTitle']  ?? r['Job Title'] ?? '').trim();
    const company   = String(r['Company']    ?? r['Entreprise'] ?? r['company'] ?? '').trim();
    const linkedinUrl = String(r['URL'] ?? r['LinkedIn URL'] ?? r['linkedinUrl'] ?? '').trim();
    const email     = String(r['Email Address'] ?? r['Email'] ?? r['email'] ?? '').trim();
    return { firstName, lastName, jobTitle, company, linkedinUrl, email };
  }).filter(r => r.firstName && r.lastName);
}

/* ── main ─────────────────────────────────────────────────── */

async function main() {
  console.log('Parsing LinkedIn data...');
  const connections  = parseConnections();
  const msgCounts    = parseMessageCounts();
  const prospects    = parseXlsx();

  console.log(`  ${connections.size} connexions directes`);
  console.log(`  ${msgCounts.size} interlocuteurs avec messages`);
  console.log(`  ${prospects.length} prospects dans le xlsx`);

  // Group prospects by company
  const companiesMap = new Map<string, ProspectRow[]>();
  for (const p of prospects) {
    if (!p.company) continue;
    if (!companiesMap.has(p.company)) companiesMap.set(p.company, []);
    companiesMap.get(p.company)!.push(p);
  }

  let upsertedCompanies = 0;
  let upsertedContacts  = 0;

  for (const [companyName, contacts] of companiesMap) {
    const companyId = `li-${slugify(companyName, '')}`.replace(/-$/, '');

    // Upsert company
    await prisma.company.upsert({
      where: { id: companyId },
      create: {
        id: companyId,
        name: companyName,
        sector: 'Autre',
        headcount: 0,
        revenueBand: 'N/A',
        logoPlaceholder: companyName.slice(0, 2).toUpperCase(),
        departments: ['HR', 'Legal', 'RSE', 'C-Suite', 'Management', 'Other'],
      },
      update: {},
    });
    upsertedCompanies++;

    for (const p of contacts) {
      const contactId = `li-${slugify(p.firstName, p.lastName)}-${companyId}`;
      const profileUrl = normalizeLinkedInUrl(p.linkedinUrl);

      const conn = profileUrl ? connections.get(profileUrl) : undefined;
      const msgCount = profileUrl ? (msgCounts.get(profileUrl) ?? 0) : 0;
      const isDirectConnection = !!conn;

      const dept     = guessDepartment(p.jobTitle);
      const seniority = guessSeniority(p.jobTitle);
      const relevance = guessRelevance(dept, seniority);
      const score    = computeScore({
        isDirectConnection,
        connectedOn: conn?.connectedOn,
        messageCount: msgCount,
        dept,
        seniority,
      });

      await prisma.contact.upsert({
        where: { id: contactId },
        create: {
          id: contactId,
          firstName:     p.firstName,
          lastName:      p.lastName,
          jobTitle:      p.jobTitle || 'N/A',
          department:    dept as any,
          email:         p.email || `${slugify(p.firstName, p.lastName)}@${slugify(companyName, '')}.com`,
          linkedinUrl:   p.linkedinUrl || '',
          seniorityLevel: seniority as any,
          relevance:     relevance as any,
          score,
          isWarm:        isDirectConnection || msgCount > 0,
          companyId,
          warmConnection: isDirectConnection ? 'LinkedIn direct' : msgCount > 0 ? 'LinkedIn messages' : null,
        },
        update: {
          score,
          isWarm: isDirectConnection || msgCount > 0,
          warmConnection: isDirectConnection ? 'LinkedIn direct' : msgCount > 0 ? 'LinkedIn messages' : null,
        },
      });
      upsertedContacts++;
    }
  }

  console.log(`\nEntreprises upserted : ${upsertedCompanies}`);
  console.log(`Contacts upserted    : ${upsertedContacts}`);

  await prisma.$disconnect();
}

main().catch(async e => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
