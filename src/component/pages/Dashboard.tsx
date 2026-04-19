import { useCRM } from '@/context/CRMContext';
import { getContactsByCompany, getTriggerEventsByCompany, getOutreachByCompany, getDepartmentColor, contacts as allContacts } from '@/data/mockData';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, Users, TrendingUp, Calendar, Flame, Mail, ExternalLink, Phone, ArrowRight } from 'lucide-react';
import { Department } from '@/types/crm';

const ALL_DEPARTMENTS: Department[] = ['HR', 'Legal', 'RSE', 'C-Suite', 'Management'];

export default function Dashboard() {
  const { selectedCompany, setSelectedContact } = useCRM();
  const companyContacts = getContactsByCompany(selectedCompany.id);
  const triggers = getTriggerEventsByCompany(selectedCompany.id);
  const outreach = getOutreachByCompany(selectedCompany.id);
  const warmContacts = companyContacts.filter(c => c.isWarm);
  const avgScore = companyContacts.length > 0 ? Math.round(companyContacts.reduce((s, c) => s + c.score, 0) / companyContacts.length) : 0;

  const deptCoverage = ALL_DEPARTMENTS.map(dept => ({
    dept,
    count: companyContacts.filter(c => c.department === dept).length,
    hasWarm: companyContacts.some(c => c.department === dept && c.isWarm),
  }));

  const channelIcon = (ch: string) => {
    if (ch === 'Email') return <Mail className="h-3.5 w-3.5" />;
    if (ch === 'LinkedIn') return <ExternalLink className="h-3.5 w-3.5" />;
    return <Phone className="h-3.5 w-3.5" />;
  };

  const triggerIcon = (type: string) => {
    const map: Record<string, string> = { hire: '👤', initiative: '🚀', press: '📰', report: '📊', legal: '⚖️' };
    return map[type] || '📌';
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Company Header */}
      <div className="gradient-primary rounded-xl p-6 text-primary-foreground">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl bg-primary-foreground/10 flex items-center justify-center text-2xl font-bold">
              {selectedCompany.logoPlaceholder}
            </div>
            <div>
              <h1 className="text-2xl font-bold">{selectedCompany.name}</h1>
              <p className="text-primary-foreground/70">{selectedCompany.sector} · {selectedCompany.revenueBand}</p>
            </div>
          </div>
          <div className="flex gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold">{selectedCompany.headcount.toLocaleString('fr-FR')}</div>
              <div className="text-xs text-primary-foreground/60">Collaborateurs</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{companyContacts.length}</div>
              <div className="text-xs text-primary-foreground/60">Contacts</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{warmContacts.length}</div>
              <div className="text-xs text-primary-foreground/60">Contacts chauds</div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Score moyen', value: avgScore, icon: TrendingUp, color: 'text-accent' },
          { label: 'Contacts identifiés', value: companyContacts.length, icon: Users, color: 'text-dept-hr' },
          { label: 'Événements récents', value: triggers.length, icon: Calendar, color: 'text-dept-legal' },
          { label: 'Contacts chauds', value: warmContacts.length, icon: Flame, color: 'text-warm' },
        ].map(stat => (
          <Card key={stat.label} className="shadow-card">
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg bg-secondary flex items-center justify-center ${stat.color}`}>
                <stat.icon className="h-5 w-5" />
              </div>
              <div>
                <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                <div className="text-xs text-muted-foreground">{stat.label}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Relationship Heatmap */}
        <Card className="shadow-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Couverture par département</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {deptCoverage.map(({ dept, count, hasWarm }) => (
              <div key={dept} className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full bg-${getDepartmentColor(dept)}`} />
                <span className="text-sm text-foreground flex-1">{dept}</span>
                <span className="text-sm font-medium text-foreground">{count}</span>
                {hasWarm && <Flame className="h-3 w-3 text-warm" />}
                <div className="w-20 h-2 rounded-full bg-muted overflow-hidden">
                  <div className={`h-full rounded-full bg-${getDepartmentColor(dept)}`} style={{ width: `${Math.min(100, count * 25)}%` }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Trigger Events Timeline */}
        <Card className="shadow-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Événements récents</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {triggers.map(event => (
                <div key={event.id} className="flex gap-3 animate-fade-in">
                  <div className="text-lg">{triggerIcon(event.type)}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">{event.title}</p>
                    <p className="text-xs text-muted-foreground line-clamp-2">{event.description}</p>
                    <p className="text-xs text-muted-foreground mt-1">{new Date(event.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Outreach Sequence */}
        <Card className="shadow-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Séquence de prospection</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {outreach.slice(0, 5).map((o, i) => {
                const contact = allContacts.find(c => c.id === o.contactId);
                if (!contact) return null;
                return (
                  <div key={o.contactId} className="flex items-center gap-3 animate-fade-in group cursor-pointer" onClick={() => setSelectedContact(contact)}>
                    <div className="w-6 h-6 rounded-full bg-accent/10 text-accent flex items-center justify-center text-xs font-bold shrink-0">{i + 1}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{contact.firstName} {contact.lastName}</p>
                      <p className="text-xs text-muted-foreground truncate">{contact.jobTitle}</p>
                    </div>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      {channelIcon(o.channel)}
                      <span className="text-xs">{o.channel}</span>
                    </div>
                    <ArrowRight className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}