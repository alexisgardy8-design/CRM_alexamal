import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import { Company, Contact, Department } from '@/types/crm';
import { companies, contacts as initialContacts } from '@/data/mockData';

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

interface CRMContextType {
  selectedCompany: Company;
  setSelectedCompany: (company: Company) => void;
  selectedContact: Contact | null;
  setSelectedContact: (contact: Contact | null) => void;
  departmentFilter: Department | 'All';
  setDepartmentFilter: (dept: Department | 'All') => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  allContacts: Contact[];
  addContact: (contact: Contact) => void;
  scoringWeights: ScoringWeights;
  setScoringWeights: (weights: ScoringWeights) => void;
}

const CRMContext = createContext<CRMContextType | undefined>(undefined);

export function CRMProvider({ children }: { children: ReactNode }) {
  const [selectedCompany, setSelectedCompany] = useState<Company>(companies[0]);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [departmentFilter, setDepartmentFilter] = useState<Department | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [allContacts, setAllContacts] = useState<Contact[]>(initialContacts);
  const [scoringWeights, setScoringWeights] = useState<ScoringWeights>(DEFAULT_WEIGHTS);

  const addContact = useCallback((contact: Contact) => {
    setAllContacts(prev => [...prev, contact]);
  }, []);

  return (
    <CRMContext.Provider value={{
      selectedCompany, setSelectedCompany,
      selectedContact, setSelectedContact,
      departmentFilter, setDepartmentFilter,
      searchQuery, setSearchQuery,
      allContacts, addContact,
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