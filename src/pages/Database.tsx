import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useCRM } from '@/context/CRMContext';
import { api } from '@/lib/api';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Search, ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Contact } from '@/types/crm';

type SortKey = 'score' | 'lastName' | 'department' | 'seniorityLevel';

export default function Database() {
  const { selectedCompany } = useCRM();
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('score');
  const [sortAsc, setSortAsc] = useState(false);

  const { data: allContacts = [], isLoading } = useQuery({
    queryKey: ['contacts', selectedCompany.id],
    queryFn: () => api.contacts.listByCompany(selectedCompany.id),
    enabled: !!selectedCompany.id,
  });

  const contacts = useMemo(() => {
    let list = [...allContacts];
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(c =>
        `${c.firstName} ${c.lastName} ${c.jobTitle} ${c.email} ${c.department}`.toLowerCase().includes(q)
      );
    }
    list.sort((a, b) => {
      const av = a[sortKey as keyof Contact];
      const bv = b[sortKey as keyof Contact];
      if (typeof av === 'number' && typeof bv === 'number') return sortAsc ? av - bv : bv - av;
      return sortAsc ? String(av).localeCompare(String(bv)) : String(bv).localeCompare(String(av));
    });
    return list;
  }, [allContacts, search, sortKey, sortAsc]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc(v => !v);
    else { setSortKey(key); setSortAsc(false); }
  };

  const scoreColor = (score: number) =>
    score >= 80 ? 'text-emerald-400' : score >= 50 ? 'text-amber-400' : 'text-rose-500';

  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">Base de données</h2>
          <p className="text-sm text-muted-foreground">{contacts.length} contacts</p>
        </div>
        <div className="relative w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9 h-9 bg-card border-border/50"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-12 rounded-lg" />)}
        </div>
      ) : (
        <div className="rounded-xl border border-border/50 overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="border-border/50 bg-card/50 hover:bg-card/50">
                <TableHead>
                  <Button variant="ghost" size="sm" onClick={() => toggleSort('lastName')} className="h-auto p-0 text-xs font-semibold text-muted-foreground hover:text-foreground">
                    Nom <ArrowUpDown className="ml-1 h-3 w-3 inline" />
                  </Button>
                </TableHead>
                <TableHead className="text-xs font-semibold text-muted-foreground">Titre</TableHead>
                <TableHead>
                  <Button variant="ghost" size="sm" onClick={() => toggleSort('department')} className="h-auto p-0 text-xs font-semibold text-muted-foreground hover:text-foreground">
                    Département <ArrowUpDown className="ml-1 h-3 w-3 inline" />
                  </Button>
                </TableHead>
                <TableHead>
                  <Button variant="ghost" size="sm" onClick={() => toggleSort('seniorityLevel')} className="h-auto p-0 text-xs font-semibold text-muted-foreground hover:text-foreground">
                    Niveau <ArrowUpDown className="ml-1 h-3 w-3 inline" />
                  </Button>
                </TableHead>
                <TableHead>
                  <Button variant="ghost" size="sm" onClick={() => toggleSort('score')} className="h-auto p-0 text-xs font-semibold text-muted-foreground hover:text-foreground">
                    Score <ArrowUpDown className="ml-1 h-3 w-3 inline" />
                  </Button>
                </TableHead>
                <TableHead className="text-xs font-semibold text-muted-foreground">Pertinence</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {contacts.map(c => (
                <TableRow key={c.id} className="border-border/30 hover:bg-accent/20 transition-colors">
                  <TableCell className="font-medium text-foreground text-sm py-3">
                    {c.firstName} {c.lastName}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground max-w-48 truncate">{c.jobTitle}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs border-border/50 text-muted-foreground">{c.department}</Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">{c.seniorityLevel}</TableCell>
                  <TableCell className={`text-sm font-bold ${scoreColor(c.score)}`}>{c.score}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`text-xs ${c.relevance === 'High' ? 'border-emerald-500/40 text-emerald-400' : c.relevance === 'Medium' ? 'border-amber-500/40 text-amber-400' : 'border-rose-500/40 text-rose-400'}`}>
                      {c.relevance}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {contacts.length === 0 && (
            <div className="py-16 text-center text-sm text-muted-foreground">Aucun contact trouvé.</div>
          )}
        </div>
      )}
    </div>
  );
}
