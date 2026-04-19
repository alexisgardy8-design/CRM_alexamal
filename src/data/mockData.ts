import { Company, Contact, Connection, TriggerEvent, Department, OutreachSuggestion } from '@/types/crm';

export const companies: Company[] = [
  {
    id: 'axa',
    name: 'AXA',
    sector: 'Assurance & Services Financiers',
    headcount: 145000,
    revenueBand: '> 100 Md€',
    logoPlaceholder: 'AXA',
    departments: ['HR', 'Legal', 'RSE', 'C-Suite', 'Management'],
  },
  {
    id: 'total',
    name: 'TotalEnergies',
    sector: 'Énergie',
    headcount: 101000,
    revenueBand: '> 200 Md€',
    logoPlaceholder: 'TE',
    departments: ['HR', 'Legal', 'RSE', 'C-Suite'],
  },
  {
    id: 'bouygues',
    name: 'Bouygues',
    sector: 'Construction & Télécoms',
    headcount: 129000,
    revenueBand: '40-50 Md€',
    logoPlaceholder: 'BY',
    departments: ['HR', 'Legal', 'RSE', 'C-Suite', 'Management'],
  },
  {
    id: 'lvmh',
    name: 'LVMH',
    sector: 'Luxe',
    headcount: 213000,
    revenueBand: '> 80 Md€',
    logoPlaceholder: 'LV',
    departments: ['HR', 'Legal', 'RSE', 'C-Suite'],
  },
  {
    id: 'carrefour',
    name: 'Carrefour',
    sector: 'Distribution',
    headcount: 321000,
    revenueBand: '> 80 Md€',
    logoPlaceholder: 'CA',
    departments: ['HR', 'Legal', 'RSE', 'C-Suite', 'Management'],
  },
];

export const contacts: Contact[] = [
  // AXA contacts (12+)
  { id: 'c1', firstName: 'Marie', lastName: 'Dupont', jobTitle: 'Directrice des Ressources Humaines', department: 'HR', email: 'm.dupont@axa.fr', linkedinUrl: 'https://linkedin.com/in/marie-dupont', seniorityLevel: 'VP', relevance: 'High', score: 92, isWarm: true, warmConnection: 'Jean-Marc Lefèvre (Responsage)', companyId: 'axa' },
  { id: 'c2', firstName: 'Philippe', lastName: 'Martin', jobTitle: 'DRH Groupe Adjoint', department: 'HR', email: 'p.martin@axa.fr', linkedinUrl: 'https://linkedin.com/in/philippe-martin', seniorityLevel: 'Director', relevance: 'High', score: 87, isWarm: false, companyId: 'axa' },
  { id: 'c3', firstName: 'Sophie', lastName: 'Bernard', jobTitle: 'Responsable QVT & Prévention RPS', department: 'HR', email: 's.bernard@axa.fr', linkedinUrl: 'https://linkedin.com/in/sophie-bernard', seniorityLevel: 'Manager', relevance: 'High', score: 88, isWarm: true, warmConnection: 'Claire Moreau (Responsage)', companyId: 'axa' },
  { id: 'c4', firstName: 'Antoine', lastName: 'Leroy', jobTitle: 'Directeur Juridique Social', department: 'Legal', email: 'a.leroy@axa.fr', linkedinUrl: 'https://linkedin.com/in/antoine-leroy', seniorityLevel: 'Director', relevance: 'High', score: 79, isWarm: false, companyId: 'axa' },
  { id: 'c5', firstName: 'Camille', lastName: 'Moreau', jobTitle: 'Juriste Droit du Travail', department: 'Legal', email: 'c.moreau@axa.fr', linkedinUrl: 'https://linkedin.com/in/camille-moreau', seniorityLevel: 'Staff', relevance: 'Medium', score: 52, isWarm: false, companyId: 'axa' },
  { id: 'c6', firstName: 'Thomas', lastName: 'Petit', jobTitle: 'Directeur RSE & Développement Durable', department: 'RSE', email: 't.petit@axa.fr', linkedinUrl: 'https://linkedin.com/in/thomas-petit', seniorityLevel: 'Director', relevance: 'High', score: 83, isWarm: false, companyId: 'axa' },
  { id: 'c7', firstName: 'Isabelle', lastName: 'Garcia', jobTitle: 'Responsable Engagements Sociétaux', department: 'RSE', email: 'i.garcia@axa.fr', linkedinUrl: 'https://linkedin.com/in/isabelle-garcia', seniorityLevel: 'Manager', relevance: 'Medium', score: 65, isWarm: false, companyId: 'axa' },
  { id: 'c8', firstName: 'Laurent', lastName: 'Roux', jobTitle: 'CEO France', department: 'C-Suite', email: 'l.roux@axa.fr', linkedinUrl: 'https://linkedin.com/in/laurent-roux', seniorityLevel: 'C-Suite', relevance: 'Medium', score: 71, isWarm: false, companyId: 'axa' },
  { id: 'c9', firstName: 'Nathalie', lastName: 'Fournier', jobTitle: 'CHRO Groupe', department: 'C-Suite', email: 'n.fournier@axa.fr', linkedinUrl: 'https://linkedin.com/in/nathalie-fournier', seniorityLevel: 'C-Suite', relevance: 'High', score: 95, isWarm: true, warmConnection: 'Pierre Duval (Responsage CEO)', companyId: 'axa' },
  { id: 'c10', firstName: 'François', lastName: 'Girard', jobTitle: 'Directeur des Relations Sociales', department: 'HR', email: 'f.girard@axa.fr', linkedinUrl: 'https://linkedin.com/in/francois-girard', seniorityLevel: 'Director', relevance: 'High', score: 81, isWarm: false, companyId: 'axa' },
  { id: 'c11', firstName: 'Emilie', lastName: 'Blanc', jobTitle: 'Responsable Formation & Développement', department: 'HR', email: 'e.blanc@axa.fr', linkedinUrl: 'https://linkedin.com/in/emilie-blanc', seniorityLevel: 'Manager', relevance: 'Medium', score: 58, isWarm: false, companyId: 'axa' },
  { id: 'c12', firstName: 'Marc', lastName: 'Dubois', jobTitle: 'Directeur Opérations France', department: 'Management', email: 'm.dubois@axa.fr', linkedinUrl: 'https://linkedin.com/in/marc-dubois', seniorityLevel: 'VP', relevance: 'Low', score: 38, isWarm: false, companyId: 'axa' },
  { id: 'c13', firstName: 'Claire', lastName: 'Lambert', jobTitle: 'VP Compliance & Ethics', department: 'Legal', email: 'c.lambert@axa.fr', linkedinUrl: 'https://linkedin.com/in/claire-lambert', seniorityLevel: 'VP', relevance: 'Medium', score: 68, isWarm: false, companyId: 'axa' },
  { id: 'c14', firstName: 'David', lastName: 'Simon', jobTitle: 'Médecin du Travail Coordinateur', department: 'HR', email: 'd.simon@axa.fr', linkedinUrl: 'https://linkedin.com/in/david-simon', seniorityLevel: 'Manager', relevance: 'Medium', score: 61, isWarm: false, companyId: 'axa' },
];

export const connections: Connection[] = [
  { sourceId: 'c9', targetId: 'c1', type: 'reports_to' },
  { sourceId: 'c1', targetId: 'c2', type: 'reports_to' },
  { sourceId: 'c1', targetId: 'c3', type: 'reports_to' },
  { sourceId: 'c1', targetId: 'c10', type: 'reports_to' },
  { sourceId: 'c1', targetId: 'c11', type: 'reports_to' },
  { sourceId: 'c1', targetId: 'c14', type: 'reports_to' },
  { sourceId: 'c4', targetId: 'c5', type: 'reports_to' },
  { sourceId: 'c4', targetId: 'c13', type: 'works_with' },
  { sourceId: 'c6', targetId: 'c7', type: 'reports_to' },
  { sourceId: 'c3', targetId: 'c6', type: 'committee' },
  { sourceId: 'c3', targetId: 'c4', type: 'committee' },
  { sourceId: 'c8', targetId: 'c9', type: 'reports_to' },
  { sourceId: 'c8', targetId: 'c12', type: 'reports_to' },
  { sourceId: 'c6', targetId: 'c9', type: 'works_with' },
  { sourceId: 'c10', targetId: 'c4', type: 'works_with' },
];

export const triggerEvents: TriggerEvent[] = [
  { id: 'e1', companyId: 'axa', date: '2025-03-15', title: 'Nouvelle CHRO nommée', description: 'Nathalie Fournier prend ses fonctions en tant que CHRO Groupe, succédant à Jean-Pierre Clamadieu. Priorité affichée : bien-être au travail et prévention des RPS.', type: 'hire' },
  { id: 'e2', companyId: 'axa', date: '2025-02-20', title: 'Publication feuille de route RSE 2025-2027', description: "AXA publie son plan RSE triennal avec un volet majeur sur l'accompagnement psychosocial des collaborateurs et la prévention du harcèlement.", type: 'report' },
  { id: 'e3', companyId: 'axa', date: '2025-01-10', title: 'Initiative bien-être au travail', description: "Lancement du programme « AXA Care » dédié à la santé mentale et au soutien psychologique des salariés sur l'ensemble du périmètre France.", type: 'initiative' },
  { id: 'e4', companyId: 'axa', date: '2024-11-05', title: 'Article presse — incidents sociaux', description: 'Le Figaro rapporte une augmentation des cas de burn-out signalés au sein des équipes commerciales AXA, relançant le débat interne sur la charge de travail.', type: 'press' },
];

export const outreachSuggestions: OutreachSuggestion[] = [
  {
    contactId: 'c9',
    channel: 'LinkedIn',
    subject: 'Félicitations pour votre nomination',
    message: `Madame Fournier,\n\nFélicitations pour votre prise de fonction en tant que CHRO Groupe chez AXA. Votre priorité affichée sur le bien-être au travail résonne fortement avec notre mission chez Responsage.\n\nNous accompagnons les grandes entreprises dans la prévention et la gestion des risques psychosociaux, avec une approche globale couvrant le juridique, le social et l'anticipation. Je serais ravi d'échanger 15 minutes sur les enjeux que vous identifiez pour 2025.\n\nBien cordialement`,
    priority: 1,
  },
  {
    contactId: 'c1',
    channel: 'Email',
    subject: 'Prévention RPS — retour d\'expérience grands groupes',
    message: `Madame Dupont,\n\nSuite au lancement du programme AXA Care, je souhaitais partager un retour d'expérience de groupes similaires qui ont structuré leur dispositif de prévention des risques psychosociaux avec Responsage.\n\nNotre solution couvre l'ensemble du spectre : ligne d'écoute, accompagnement juridique, médiation, et tableau de bord RH pour piloter les indicateurs clés. Seriez-vous disponible pour un échange de 20 minutes ?\n\nCordialement`,
    priority: 2,
  },
  {
    contactId: 'c3',
    channel: 'LinkedIn',
    subject: 'QVT & RPS — échangeons ?',
    message: `Madame Bernard,\n\nEn tant que Responsable QVT & Prévention RPS, vous êtes au cœur des enjeux qui nous animent chez Responsage. Claire Moreau, qui vous connaît, m'a suggéré de vous contacter.\n\nNous aidons les DRH à structurer une réponse complète aux risques psychosociaux — prévention, gestion de crise, et conformité. Un café virtuel pour en discuter ?\n\nBien à vous`,
    priority: 3,
  },
  {
    contactId: 'c6',
    channel: 'Email',
    subject: 'Feuille de route RSE & volet social',
    message: `Monsieur Petit,\n\nLa feuille de route RSE 2025-2027 d'AXA met l'accent sur l'accompagnement psychosocial — un domaine dans lequel Responsage apporte une solution éprouvée par plusieurs groupes du CAC 40.\n\nNous pourrions échanger sur la façon dont notre plateforme s'intègre aux engagements RSE pour créer un impact mesurable. Seriez-vous intéressé par une démonstration rapide ?\n\nCordialement`,
    priority: 4,
  },
  {
    contactId: 'c4',
    channel: 'Phone',
    subject: 'Conformité droit social & prévention',
    message: `Monsieur Leroy,\n\nLes évolutions récentes du droit social renforcent les obligations de l'employeur en matière de prévention des RPS. Responsage propose un dispositif complet qui sécurise juridiquement l'entreprise tout en accompagnant les collaborateurs.\n\nJe me permets de vous appeler cette semaine pour un échange rapide de 10 minutes. Quel créneau vous conviendrait ?\n\nCordialement`,
    priority: 5,
  },
];

export function getContactsByCompany(companyId: string): Contact[] {
  return contacts.filter(c => c.companyId === companyId);
}

export function getConnectionsByCompany(companyId: string): Connection[] {
  const companyContactIds = new Set(getContactsByCompany(companyId).map(c => c.id));
  return connections.filter(c => companyContactIds.has(c.sourceId) || companyContactIds.has(c.targetId));
}

export function getTriggerEventsByCompany(companyId: string): TriggerEvent[] {
  return triggerEvents.filter(e => e.companyId === companyId);
}

export function getOutreachByCompany(companyId: string): OutreachSuggestion[] {
  const companyContactIds = new Set(getContactsByCompany(companyId).map(c => c.id));
  return outreachSuggestions.filter(o => companyContactIds.has(o.contactId)).sort((a, b) => a.priority - b.priority);
}

export function getDepartmentColor(dept: Department): string {
  const map: Record<Department, string> = {
    'HR': 'dept-hr',
    'Legal': 'dept-legal',
    'RSE': 'dept-rse',
    'C-Suite': 'dept-csuite',
    'Management': 'dept-management',
    'Other': 'dept-other',
  };
  return map[dept];
}

export function getDepartmentHex(dept: Department): string {
  const map: Record<Department, string> = {
    'HR': '#4A90D9',
    'Legal': '#9B59B6',
    'RSE': '#2ECC71',
    'C-Suite': '#E67E22',
    'Management': '#F1C40F',
    'Other': '#95A5A6',
  };
  return map[dept];
}