import { useState, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useCRM } from '@/context/CRMContext';
import { api } from '@/lib/api';
import { NetworkGraph } from '@/components/crm/NetworkGraph';
import { ContactDetailPanel } from '@/components/crm/ContactDetailPanel';
import { Contact, Department } from '@/types/crm';

const DEPT_LEGEND: { dept: Department; label: string; color: string }[] = [
  { dept: 'HR',         label: 'RH',        color: '#4A90D9' },
  { dept: 'Legal',      label: 'Juridique',  color: '#9B59B6' },
  { dept: 'RSE',        label: 'RSE',        color: '#2ECC71' },
  { dept: 'C-Suite',    label: 'Direction',  color: '#E67E22' },
  { dept: 'Management', label: 'Management', color: '#F1C40F' },
];

export default function NetworkMapPage() {
  const { selectedCompany } = useCRM();
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);

  const { data: contacts = [] } = useQuery({
    queryKey: ['contacts', selectedCompany.id],
    queryFn: () => api.contacts.listByCompany(selectedCompany.id),
    enabled: !!selectedCompany.id,
  });

  const { data: connections = [] } = useQuery({
    queryKey: ['connections', selectedCompany.id],
    queryFn: () => api.connections.listByCompany(selectedCompany.id),
    enabled: !!selectedCompany.id,
  });

  const handleNodeClick = useCallback((contact: Contact) => {
    setSelectedContact(contact);
  }, []);

  return (
    <div className="flex h-[calc(100vh-60px)] gap-0">
      <div className="flex-1 flex flex-col gap-4 min-w-0">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-[15px] font-semibold" style={{ color: 'var(--tx)', letterSpacing: '-0.3px' }}>
              Réseau — {selectedCompany.name}
            </h2>
            <p className="text-[12px] font-mono mt-0.5" style={{ color: 'var(--tx3)' }}>
              {contacts.length} contacts · {connections.length} connexions
            </p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            {DEPT_LEGEND.map(({ dept, label, color }) => (
              <div key={dept} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: color }} />
                <span className="text-[11px] font-mono" style={{ color: 'var(--tx3)' }}>{label}</span>
              </div>
            ))}
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full border-2" style={{ borderColor: 'var(--c-amber)' }} />
              <span className="text-[11px] font-mono" style={{ color: 'var(--tx3)' }}>Chaud</span>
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

        <div className="flex items-center gap-4">
          <span className="text-[11px] font-mono" style={{ color: 'var(--tx3)' }}>━ Hiérarchique</span>
          <span className="text-[11px] font-mono" style={{ color: 'var(--tx3)' }}>━ Collaboration</span>
          <span className="text-[11px] font-mono ml-auto" style={{ color: 'var(--tx3)' }}>
            Taille du nœud = score · Cliquer pour détails
          </span>
        </div>
      </div>

      {selectedContact && (
        <ContactDetailPanel contact={selectedContact} onClose={() => setSelectedContact(null)} />
      )}
    </div>
  );
}
