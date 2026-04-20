import { useState, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useCRM } from '@/context/CRMContext';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { api } from '@/lib/api';
import { NetworkGraph } from '@/components/crm/NetworkGraph';
import { ContactDetailPanel } from '@/components/crm/ContactDetailPanel';
import { Contact } from '@/types/crm';

const DEPT_LEGEND = [
  { label: 'RH',        color: '#4A90D9' },
  { label: 'Juridique', color: '#9B59B6' },
  { label: 'RSE',       color: '#2ECC71' },
  { label: 'Direction', color: '#E67E22' },
  { label: 'Management',color: '#F1C40F' },
];

export default function NetworkMapPage() {
  const { selectedCompany } = useCRM();
  const currentUser = useCurrentUser();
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

  const { data: outreach = [] } = useQuery({
    queryKey: ['outreach', selectedCompany.id],
    queryFn: () => api.outreach.listByCompany(selectedCompany.id),
    enabled: !!selectedCompany.id,
  });

  const outreachByContact = new Map(outreach.map(o => [o.contactId, o]));

  const handleNodeClick = useCallback((contact: Contact | null) => {
    setSelectedContact(contact);
  }, []);

  return (
    <div className="flex h-[calc(100vh-60px)] gap-0 overflow-hidden">
      <div className="flex-1 flex flex-col gap-3 min-w-0 p-6 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-[15px] font-semibold" style={{ color: 'var(--tx)', letterSpacing: '-0.3px' }}>
              Réseau — {selectedCompany.name}
            </h2>
            <p className="text-[12px] font-mono mt-0.5" style={{ color: 'var(--tx3)' }}>
              {contacts.length} contacts · {connections.length} connexions ·{' '}
              <span style={{ color: 'var(--c-amber)' }}>cliquer sur un lien pour contacter</span>
            </p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            {DEPT_LEGEND.map(({ label, color }) => (
              <div key={label} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: color }} />
                <span className="text-[11px] font-mono" style={{ color: 'var(--tx3)' }}>{label}</span>
              </div>
            ))}
            <div className="flex items-center gap-1.5 ml-2 pl-2" style={{ borderLeft: '1px solid var(--brd)' }}>
              <div className="w-2.5 h-2.5 rounded-full" style={{ border: '2px solid var(--c-amber)' }} />
              <span className="text-[11px] font-mono" style={{ color: 'var(--c-amber)' }}>Chaud</span>
            </div>
          </div>
        </div>

        {/* Graph */}
        <div className="flex-1 min-h-0">
          <NetworkGraph
            contacts={contacts}
            connections={connections}
            outreach={outreach}
            currentUser={currentUser}
            onNodeClick={handleNodeClick}
          />
        </div>

        {/* Legend row */}
        <div className="flex items-center gap-5 shrink-0">
          <div className="flex items-center gap-2">
            <div style={{ width: 20, height: 1.5, background: 'rgba(255,255,255,0.18)' }} />
            <span className="text-[11px] font-mono" style={{ color: 'var(--tx3)' }}>Hiérarchique</span>
          </div>
          <div className="flex items-center gap-2">
            <div style={{ width: 20, height: 1.5, background: 'rgba(100,160,255,0.4)' }} />
            <span className="text-[11px] font-mono" style={{ color: 'var(--tx3)' }}>Collaboration</span>
          </div>
          <div className="flex items-center gap-2">
            <svg width="20" height="4"><line x1="0" y1="2" x2="20" y2="2" stroke="rgba(255,200,60,0.5)" strokeWidth="1.5" strokeDasharray="4,3"/></svg>
            <span className="text-[11px] font-mono" style={{ color: 'var(--tx3)' }}>Comité</span>
          </div>
          <span className="ml-auto text-[11px] font-mono" style={{ color: 'var(--tx3)' }}>
            Taille nœud = score · Cliquer nœud = profil · <span style={{ color: 'var(--brand)' }}>Cliquer lien = email</span>
          </span>
        </div>
      </div>

      {selectedContact && (
        <ContactDetailPanel
          contact={selectedContact}
          onClose={() => setSelectedContact(null)}
          outreachSuggestion={outreachByContact.get(selectedContact.id) ?? null}
        />
      )}
    </div>
  );
}
