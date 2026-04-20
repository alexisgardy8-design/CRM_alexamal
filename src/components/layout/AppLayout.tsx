import { ReactNode, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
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
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-14 flex items-center justify-between border-b border-border/40 bg-card/50 backdrop-blur-sm px-4 shrink-0">
            <div className="flex items-center gap-3">
              <SidebarTrigger className="text-muted-foreground hover:text-foreground" />
              <div className="h-5 w-px bg-border/50" />
              {companies.length === 0 ? (
                <Skeleton className="h-8 w-48" />
              ) : (
                <Select
                  value={selectedCompany.id}
                  onValueChange={v => {
                    const c = companies.find(co => co.id === v);
                    if (c) setSelectedCompany(c);
                  }}
                >
                  <SelectTrigger className="w-[200px] border-0 bg-accent/30 h-8 text-sm font-medium">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {companies.map(c => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
            <div className="flex items-center gap-2">
              {selectedCompany.id && (
                <>
                  <span className="text-xs text-muted-foreground">{selectedCompany.headcount.toLocaleString('fr-FR')} collaborateurs</span>
                  <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">{selectedCompany.sector}</span>
                </>
              )}
            </div>
          </header>
          <main className="flex-1 overflow-auto p-6 bg-background">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
