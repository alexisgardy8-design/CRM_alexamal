import { Contact, Department, SeniorityLevel } from '@/types/crm';

interface ScoreFactors {
  titleRelevance: number;
  seniorityLevel: number;
  departmentMatch: number;
  internalConnection: number;
  companySize: number;
  triggerEvent: number;
}

interface ScoreWeights {
  titleRelevance: number;
  seniorityLevel: number;
  departmentMatch: number;
  internalConnection: number;
  companySize: number;
  triggerEvent: number;
}

const DEFAULT_WEIGHTS: ScoreWeights = {
  titleRelevance: 0.25,
  seniorityLevel: 0.15,
  departmentMatch: 0.15,
  internalConnection: 0.20,
  companySize: 0.10,
  triggerEvent: 0.15,
};

const TITLE_KEYWORDS_HIGH = ['drh', 'chro', 'directeur ressources humaines', 'directrice ressources humaines', 'vp hr', 'directeur juridique', 'directrice juridique', 'directeur rse', 'directrice rse', 'responsable qvt', 'prévention rps'];
const TITLE_KEYWORDS_MEDIUM = ['responsable', 'manager', 'juriste', 'médecin du travail', 'relations sociales'];

export function calculateTitleRelevance(title: string): number {
  const lower = title.toLowerCase();
  if (TITLE_KEYWORDS_HIGH.some(k => lower.includes(k))) return 100;
  if (TITLE_KEYWORDS_MEDIUM.some(k => lower.includes(k))) return 60;
  return 20;
}

export function calculateSeniorityScore(level: SeniorityLevel): number {
  const map: Record<SeniorityLevel, number> = { 'C-Suite': 100, 'VP': 80, 'Director': 60, 'Manager': 40, 'Staff': 20 };
  return map[level];
}

export function calculateDepartmentMatch(dept: Department): number {
  const map: Record<Department, number> = { 'HR': 100, 'Legal': 90, 'RSE': 85, 'C-Suite': 70, 'Management': 30, 'Other': 10 };
  return map[dept];
}

export function calculateScore(contact: Contact, headcount: number, hasTrigger: boolean, weights?: ScoreWeights): { total: number; factors: ScoreFactors } {
  const w = weights || DEFAULT_WEIGHTS;
  const titleRelevance = calculateTitleRelevance(contact.jobTitle);
  const seniorityLevel = calculateSeniorityScore(contact.seniorityLevel);
  const departmentMatch = calculateDepartmentMatch(contact.department);
  const internalConnection = contact.isWarm ? 100 : 0;
  const companySize = Math.min(100, (headcount / 3000) * 100);
  const triggerEvent = hasTrigger ? 80 : 0;

  const total = Math.round(
    titleRelevance * w.titleRelevance +
    seniorityLevel * w.seniorityLevel +
    departmentMatch * w.departmentMatch +
    internalConnection * w.internalConnection +
    companySize * w.companySize +
    triggerEvent * w.triggerEvent
  );

  return { total: Math.min(100, total), factors: { titleRelevance, seniorityLevel, departmentMatch, internalConnection, companySize, triggerEvent } };
}

export function getScoreColor(score: number): string {
  if (score >= 70) return 'score-high';
  if (score >= 40) return 'score-medium';
  return 'score-low';
}

export function getScoreLabel(score: number): string {
  if (score >= 70) return 'High';
  if (score >= 40) return 'Medium';
  return 'Low';
}