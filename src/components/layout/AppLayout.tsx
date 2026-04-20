import { ReactNode, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AppSidebar } from './AppSidebar';
import { useCRM } from '@/context/CRMContext';
import { api } from '@/lib/api';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';

export function AppLayout({ children }: { children: ReactNode }) {
  const { selectedCompany, setSelectedCompany } = useCRM();

  const { data: companies = [] } = useQuery({
    queryKey: ['companies'],
    queryFn: api.companies.list,
  });

  useEffect(() => {
    if (companies.length > 0 && !selectedCompany.id) {
      setSelectedCompany(companies[0]);
    }
  }, [companies, selectedCompany.id, setSelectedCompany]);

  return (
    <div className="flex min-h-screen" style={{ background: 'var(--bg)' }}>
      <AppSidebar />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header
          className="h-[60px] flex items-center justify-between px-6 shrink-0"
          style={{
            background: 'var(--bg2)',
            borderBottom: '1px solid var(--brd)',
          }}
        >
          <div className="flex flex-col gap-0.5">
            {companies.length === 0 ? (
              <Skeleton className="h-5 w-40" />
            ) : (
              <Select
                value={selectedCompany.id}
                onValueChange={v => {
                  const c = companies.find(co => co.id === v);
                  if (c) setSelectedCompany(c);
                }}
              >
                <SelectTrigger
                  className="border-0 bg-transparent p-0 h-auto text-[15px] font-semibold focus:ring-0 focus:ring-offset-0 gap-1.5"
                  style={{ color: 'var(--tx)', letterSpacing: '-0.3px' }}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {companies.map(c => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            {selectedCompany.id && (
              <p className="text-[12px] font-mono" style={{ color: 'var(--tx3)' }}>
                {selectedCompany.sector} · {selectedCompany.headcount.toLocaleString('fr-FR')} collab.
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            {selectedCompany.id && (
              <span
                className="text-[11px] font-mono px-2 py-0.5 rounded"
                style={{
                  background: 'color-mix(in oklch, var(--brand) 12%, transparent)',
                  color: 'var(--brand)',
                }}
              >
                {selectedCompany.sector}
              </span>
            )}
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto p-6" style={{ background: 'var(--bg)' }}>
          {children}
        </main>
      </div>
    </div>
  );
}
