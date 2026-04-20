import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useCRM } from '@/context/CRMContext';
import { api } from '@/lib/api';
import { ContactCard } from '@/components/crm/ContactCard';
import { ContactDetailPanel } from '@/components/crm/ContactDetailPanel';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Search, Download, SortAsc, SortDesc, Filter } from 'lucide-react';
import { Department, Contact } from '@/types/crm';
import { AddContactDialog } from '@/components/crm/AddContactDialog';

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
    <div className="flex h-full gap-4">
      <div className="flex-1 space-y-4 min-w-0">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-foreground">Prospection — {selectedCompany.name}</h2>
            <p className="text-sm text-muted-foreground">{contacts.length} contacts identifiés</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setSortAsc(!sortAsc)} className="text-xs border-border/50">
              {sortAsc ? <SortAsc className="h-3.5 w-3.5 mr-1" /> : <SortDesc className="h-3.5 w-3.5 mr-1" />}
              Score
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportCSV} className="text-xs border-border/50">
              <Download className="h-3.5 w-3.5 mr-1" />CSV
            </Button>
            <AddContactDialog />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher un contact..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9 h-9 bg-card border-border/50"
            />
          </div>
          <div className="flex items-center gap-1.5">
            <Filter className="h-4 w-4 text-muted-foreground" />
            {DEPARTMENTS.map(dept => (
              <button
                key={dept}
                onClick={() => setDeptFilter(dept)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                  deptFilter === dept
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-accent text-muted-foreground hover:bg-accent/80 hover:text-foreground'
                }`}
              >
                {dept === 'All' ? 'Tous' : dept}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {contacts.map(contact => (
              <ContactCard key={contact.id} contact={contact} onClick={() => setSelectedContact(contact)} />
            ))}
          </div>
        )}

        {!isLoading && contacts.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <p className="text-sm">Aucun contact trouvé pour ces critères.</p>
          </div>
        )}
      </div>

      {selectedContact && (
        <ContactDetailPanel contact={selectedContact} onClose={() => setSelectedContact(null)} />
      )}
    </div>
  );
}
