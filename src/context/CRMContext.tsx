import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Company, Contact, Department } from '@/types/crm';

export interface ScoringWeights {
  titleRelevance: number;
  seniorityLevel: number;
  departmentMatch: number;
  internalConnection: number;
  companySize: number;
  triggerEvent: number;
}

export const DEFAULT_WEIGHTS: ScoringWeights = {
  titleRelevance: 25,
  seniorityLevel: 15,
  departmentMatch: 15,
  internalConnection: 20,
  companySize: 10,
  triggerEvent: 15,
};

const EMPTY_COMPANY: Company = {
  id: '',
  name: '',
  sector: '',
  headcount: 0,
  revenueBand: '',
  logoPlaceholder: '...',
  departments: [],
};

interface CRMContextType {
  selectedCompany: Company;
  setSelectedCompany: (company: Company) => void;
  selectedContact: Contact | null;
  setSelectedContact: (contact: Contact | null) => void;
  departmentFilter: Department | 'All';
  setDepartmentFilter: (dept: Department | 'All') => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  scoringWeights: ScoringWeights;
  setScoringWeights: (weights: ScoringWeights) => void;
}

const CRMContext = createContext<CRMContextType | undefined>(undefined);

export function CRMProvider({ children }: { children: ReactNode }) {
  const [selectedCompany, setSelectedCompany] = useState<Company>(EMPTY_COMPANY);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [departmentFilter, setDepartmentFilter] = useState<Department | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [scoringWeights, setScoringWeights] = useState<ScoringWeights>(DEFAULT_WEIGHTS);

  return (
    <CRMContext.Provider value={{
      selectedCompany, setSelectedCompany,
      selectedContact, setSelectedContact,
      departmentFilter, setDepartmentFilter,
      searchQuery, setSearchQuery,
      scoringWeights, setScoringWeights,
    }}>
      {children}
    </CRMContext.Provider>
  );
}

export function useCRM() {
  const ctx = useContext(CRMContext);
  if (!ctx) throw new Error('useCRM must be used within CRMProvider');
  return ctx;
}
