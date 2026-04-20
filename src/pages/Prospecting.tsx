import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useCRM } from '@/context/CRMContext';
import { api } from '@/lib/api';
import { ContactCard } from '@/components/crm/ContactCard';
import { ContactDetailPanel } from '@/components/crm/ContactDetailPanel';
import { Skeleton } from '@/components/ui/skeleton';
import { Search, Download, ArrowUpDown } from 'lucide-react';
import { Department, Contact } from '@/types/crm';

const DEPARTMENTS: (Department | 'All')[] = ['All', 'HR', 'Legal', 'RSE', 'C-Suite', 'Management'];

export default function Prospecting() {
  const { selectedCompany } = useCRM();
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState<Department | 'All'>('All');
  const [sortAsc, setSortAsc] = useState(false);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);

  const { data: allContacts = [], isLoading } = useQuery({
    queryKey: ['contacts', selectedCompany.id],
    queryFn: () => api.contacts.listByCompany(selectedCompany.id),
    enabled: !!selectedCompany.id,
  });

  const { data: outreach = [] } = useQuery({
    queryKey: ['outreach', selectedCompany.id],
    queryFn: () => api.outreach.listByCompany(selectedCompany.id),
    enabled: !!selectedCompany.id,
  });

  const outreachByContact = new Map(outreach.map(o => [o.contactId, o]));

  const contacts = useMemo(() => {
    let list = [...allContacts];
    if (deptFilter !== 'All') list = list.filter(c => c.department === deptFilter);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(c =>
        `${c.firstName} ${c.lastName} ${c.jobTitle} ${c.email}`.toLowerCase().includes(q)
      );
    }
    list.sort((a, b) => sortAsc ? a.score - b.score : b.score - a.score);
    return list;
  }, [allContacts, deptFilter, search, sortAsc]);

  const handleExportCSV = () => {
    const headers = ['Nom', 'Prénom', 'Titre', 'Département', 'Email', 'Score', 'Pertinence'];
    const rows = contacts.map(c => [c.lastName, c.firstName, c.jobTitle, c.department, c.email, c.score, c.relevance]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${selectedCompany.name}_contacts.csv`; a.click();
  };

  return (
    <div className="flex h-full gap-0 overflow-hidden">
      <div className="flex-1 flex flex-col min-w-0 p-6 gap-4 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-[15px] font-semibold" style={{ color: 'var(--tx)', letterSpacing: '-0.3px' }}>
              Prospection — {selectedCompany.name}
            </h2>
            <p className="text-[12px] font-mono mt-0.5" style={{ color: 'var(--tx3)' }}>
              {contacts.length} contacts identifiés · {contacts.filter(c => c.isWarm).length} chauds
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSortAsc(!sortAsc)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[13px] font-medium transition-all"
              style={{ border: '1px solid var(--brd)', color: 'var(--tx2)', background: 'transparent' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--bg3)'; (e.currentTarget as HTMLElement).style.color = 'var(--tx)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = ''; (e.currentTarget as HTMLElement).style.color = 'var(--tx2)'; }}
            >
              <ArrowUpDown className="h-3.5 w-3.5" />
              Score {sortAsc ? '↑' : '↓'}
            </button>
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[13px] font-medium transition-all"
              style={{ border: '1px solid var(--brd)', color: 'var(--tx2)', background: 'transparent' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--bg3)'; (e.currentTarget as HTMLElement).style.color = 'var(--tx)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = ''; (e.currentTarget as HTMLElement).style.color = 'var(--tx2)'; }}
            >
              <Download className="h-3.5 w-3.5" />
              CSV
            </button>
          </div>
        </div>

        {/* Search + filters */}
        <div className="flex items-center gap-3 flex-wrap shrink-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5" style={{ color: 'var(--tx3)' }} />
            <input
              type="text"
              placeholder="Rechercher un contact..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9 pr-3 h-9 rounded-lg text-[13px] outline-none w-64 transition-all"
              style={{ background: 'var(--bg3)', border: '1px solid var(--brd)', color: 'var(--tx)' }}
              onFocus={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--brd-hover)'; }}
              onBlur={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--brd)'; }}
            />
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {DEPARTMENTS.map(dept => (
              <button
                key={dept}
                onClick={() => setDeptFilter(dept)}
                className="px-3 py-1 rounded-[20px] text-[12px] font-medium transition-all"
                style={deptFilter === dept ? {
                  background: 'color-mix(in oklch, var(--brand) 15%, transparent)',
                  color: 'var(--brand)',
                  border: '1px solid color-mix(in oklch, var(--brand) 30%, transparent)',
                } : {
                  background: 'var(--bg3)', color: 'var(--tx2)', border: '1px solid var(--brd)',
                }}
              >
                {dept === 'All' ? 'Tous' : dept}
              </button>
            ))}
          </div>
        </div>

        {/* Cards */}
        <div className="flex-1 overflow-y-auto pr-1">
          {isLoading ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-24 rounded-[10px]" />)}
            </div>
          ) : contacts.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-[13px]" style={{ color: 'var(--tx3)' }}>Aucun contact pour ces critères.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {contacts.map((c, i) => (
                <div key={c.id} className="animate-fade-in" style={{ animationDelay: `${i * 30}ms` }}>
                  <ContactCard
                    contact={c}
                    onClick={() => setSelectedContact(c)}
                    outreachSuggestion={outreachByContact.get(c.id) ?? null}
                  />
                </div>
              ))}
            </div>
          )}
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
