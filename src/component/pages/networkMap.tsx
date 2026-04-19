import { useState, useCallback } from 'react';
import { useCRM } from '@/context/CRMContext';
import { getContactsByCompany, getConnectionsByCompany, getDepartmentColor } from '@/data/mockData';
import { NetworkGraph } from '@/components/crm/NetworkGraph';
import { ContactDetailPanel } from '@/components/crm/ContactDetailPanel';
import { Contact, Department } from '@/types/crm';
import { Badge } from '@/components/ui/badge';

const DEPT_LEGEND: { dept: Department; label: string }[] = [
  { dept: 'HR', label: 'RH' },
  { dept: 'Legal', label: 'Juridique' },
  { dept: 'RSE', label: 'RSE' },
  { dept: 'C-Suite', label: 'Direction' },
  { dept: 'Management', label: 'Management' },
];

export default function NetworkMapPage() {
  const { selectedCompany } = useCRM();
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);

  const contacts = getContactsByCompany(selectedCompany.id);
  const connections = getConnectionsByCompany(selectedCompany.id);

  const handleNodeClick = useCallback((contact: Contact) => {
    setSelectedContact(contact);
  }, []);

  return (
    <div className="flex h-[calc(100vh-5rem)]">
      <div className="flex-1 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-foreground">Réseau d'influence — {selectedCompany.name}</h2>
            <p className="text-sm text-muted-foreground">{contacts.length} contacts · {connections.length} connexions</p>
          </div>
          <div className="flex items-center gap-2">
            {DEPT_LEGEND.map(({ dept, label }) => (
              <div key={dept} className="flex items-center gap-1.5">
                <div className={`w-3 h-3 rounded-full bg-${getDepartmentColor(dept)}`} />
                <span className="text-xs text-muted-foreground">{label}</span>
              </div>
            ))}
            <div className="ml-2 flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full border-2 border-warm bg-transparent" />
              <span className="text-xs text-muted-foreground">Contact chaud</span>
            </div>
          </div>
        </div>

        <div className="flex-1">
          <NetworkGraph
            contacts={contacts}
            connections={connections}
            onNodeClick={handleNodeClick}
          />
        </div>

        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span>━━ Hiérarchique</span>
          <span>━━ Collaboration</span>
          <span>╌╌ Comité commun</span>
          <span className="ml-auto">Taille du nœud = score de pertinence · Cliquer pour voir les détails · Glisser pour déplacer</span>
        </div>
      </div>

      {selectedContact && (
        <ContactDetailPanel contact={selectedContact} onClose={() => setSelectedContact(null)} />
      )}
    </div>
  );
}