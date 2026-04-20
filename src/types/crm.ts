export type Department = 'HR' | 'Legal' | 'RSE' | 'C-Suite' | 'Management' | 'Other';
export type Relevance = 'High' | 'Medium' | 'Low';
export type SeniorityLevel = 'C-Suite' | 'VP' | 'Director' | 'Manager' | 'Staff';
export type OutreachChannel = 'LinkedIn' | 'Email' | 'Phone';

export interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  jobTitle: string;
  department: Department;
  email: string;
  linkedinUrl: string;
  seniorityLevel: SeniorityLevel;
  relevance: Relevance;
  score: number;
  isWarm: boolean;
  warmConnection?: string;
  photoUrl?: string;
  companyId: string;
}

export interface Company {
  id: string;
  name: string;
  sector: string;
  headcount: number;
  revenueBand: string;
  logoPlaceholder: string;
  departments: Department[];
}

export interface TriggerEvent {
  id: string;
  companyId: string;
  date: string;
  title: string;
  description: string;
  type: 'hire' | 'initiative' | 'press' | 'legal' | 'report';
}

export interface Connection {
  sourceId: string;
  targetId: string;
  type: 'reports_to' | 'works_with' | 'committee';
}

export interface OutreachSuggestion {
  contactId: string;
  channel: OutreachChannel;
  subject: string;
  message: string;
  priority: number;
}

export interface UserProfile {
  firstName: string;
  lastName: string;
  initials: string;
  company: string;
  email?: string;
}