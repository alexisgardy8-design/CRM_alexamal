import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useCRM } from '@/context/CRMContext';
import { api } from '@/lib/api';
import { Skeleton } from '@/components/ui/skeleton';
import { Search, ArrowUpDown } from 'lucide-react';
import { Contact } from '@/types/crm';

type SortKey = 'score' | 'lastName' | 'department' | 'seniorityLevel';

const DEPT_HEX: Record<string, string> = {
  HR: '#4A90D9', Legal: '#9B59B6', RSE: '#2ECC71',
  'C-Suite': '#E67E22', Management: '#F1C40F', Other: '#95A5A6',
};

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
    score >= 80 ? 'var(--c-green)' : score >= 50 ? 'var(--c-amber)' : 'var(--c-red)';

  const relevanceStyle = (rel: string) =>
    rel === 'High'
      ? { background: 'color-mix(in oklch, var(--c-green) 12%, transparent)', color: 'var(--c-green)' }
      : rel === 'Medium'
      ? { background: 'color-mix(in oklch, var(--c-amber) 12%, transparent)', color: 'var(--c-amber)' }
      : { background: 'var(--bg4)', color: 'var(--tx3)' };

  const SortTh = ({ label, k }: { label: string; k: SortKey }) => (
    <th
      className="px-4 pb-3 pt-3 text-left text-[11px] font-mono uppercase tracking-[0.8px] cursor-pointer select-none"
      style={{ color: sortKey === k ? 'var(--tx2)' : 'var(--tx3)' }}
      onClick={() => toggleSort(k)}
    >
      <span className="flex items-center gap-1">
        {label}
        <ArrowUpDown className="h-3 w-3 opacity-50" />
      </span>
    </th>
  );

  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-[15px] font-semibold" style={{ color: 'var(--tx)', letterSpacing: '-0.3px' }}>Base de données</h2>
          <p className="text-[12px] font-mono mt-0.5" style={{ color: 'var(--tx3)' }}>{contacts.length} contacts</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5" style={{ color: 'var(--tx3)' }} />
          <input
            type="text"
            placeholder="Rechercher..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9 pr-3 h-9 rounded-lg text-[13px] w-64 outline-none transition-all"
            style={{ background: 'var(--bg3)', border: '1px solid var(--brd)', color: 'var(--tx)' }}
            onFocus={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--brd-hover)'; }}
            onBlur={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--brd)'; }}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-12 rounded-lg" />)}
        </div>
      ) : (
        <div className="rounded-[10px] overflow-hidden" style={{ border: '1px solid var(--brd)' }}>
          <table className="w-full border-collapse">
            <thead>
              <tr style={{ background: 'var(--bg2)' }}>
                <SortTh label="Nom"        k="lastName" />
                <th className="px-4 pb-3 pt-3 text-left text-[11px] font-mono uppercase tracking-[0.8px]" style={{ color: 'var(--tx3)' }}>Titre</th>
                <SortTh label="Département" k="department" />
                <SortTh label="Niveau"      k="seniorityLevel" />
                <SortTh label="Score"       k="score" />
                <th className="px-4 pb-3 pt-3 text-left text-[11px] font-mono uppercase tracking-[0.8px]" style={{ color: 'var(--tx3)' }}>Pertinence</th>
              </tr>
            </thead>
            <tbody>
              {contacts.map(c => (
                <tr
                  key={c.id}
                  className="transition-colors"
                  style={{ borderTop: '1px solid var(--brd)' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--bg3)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = ''; }}
                >
                  <td className="px-4 py-3 text-[13px] font-medium" style={{ color: 'var(--tx)' }}>
                    {c.firstName} {c.lastName}
                  </td>
                  <td className="px-4 py-3 text-[12px] max-w-48 truncate" style={{ color: 'var(--tx2)' }}>{c.jobTitle}</td>
                  <td className="px-4 py-3">
                    <span
                      className="px-2 py-0.5 rounded text-[11px] font-mono font-medium"
                      style={{ background: `${DEPT_HEX[c.department] ?? '#95A5A6'}20`, color: DEPT_HEX[c.department] ?? '#95A5A6' }}
                    >
                      {c.department}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[12px] font-mono" style={{ color: 'var(--tx2)' }}>{c.seniorityLevel}</td>
                  <td className="px-4 py-3 text-[13px] font-bold font-mono" style={{ color: scoreColor(c.score) }}>{c.score}</td>
                  <td className="px-4 py-3">
                    <span
                      className="px-2 py-0.5 rounded text-[11px] font-mono font-medium"
                      style={relevanceStyle(c.relevance)}
                    >
                      {c.relevance}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {contacts.length === 0 && (
            <div className="py-16 text-center text-[13px]" style={{ color: 'var(--tx3)' }}>Aucun contact trouvé.</div>
          )}
        </div>
      )}
    </div>
  );
}
