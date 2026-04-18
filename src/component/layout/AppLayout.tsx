import { ReactNode } from 'react';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from './AppSidebar';
import { useCRM } from '@/context/CRMContext';
import { companies } from '@/data/mockData';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export function AppLayout({ children }: { children: ReactNode }) {
  const { selectedCompany, setSelectedCompany } = useCRM();

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-14 flex items-center justify-between border-b bg-card px-4 shrink-0">
            <div className="flex items-center gap-3">
              <SidebarTrigger className="text-muted-foreground" />
              <div className="h-6 w-px bg-border" />
              <Select value={selectedCompany.id} onValueChange={(v) => { const c = companies.find(co => co.id === v); if (c) setSelectedCompany(c); }}>
                <SelectTrigger className="w-[200px] border-0 bg-secondary/50 h-8 text-sm font-medium">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {companies.map(c => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">{selectedCompany.headcount.toLocaleString('fr-FR')} collaborateurs</span>
              <span className="text-xs bg-accent/10 text-accent px-2 py-0.5 rounded-full font-medium">{selectedCompany.sector}</span>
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