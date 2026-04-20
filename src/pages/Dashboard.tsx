import { useQuery } from '@tanstack/react-query';
import { useCRM } from '@/context/CRMContext';
import { api } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Users, TrendingUp, Calendar, Flame, Mail, ExternalLink, Phone, ArrowRight } from 'lucide-react';
import { Department, Contact } from '@/types/crm';

const ALL_DEPARTMENTS: Department[] = ['HR', 'Legal', 'RSE', 'C-Suite', 'Management'];

const DEPT_HEX: Record<string, string> = {
  HR: '#4A90D9', Legal: '#9B59B6', RSE: '#2ECC71',
  'C-Suite': '#E67E22', Management: '#F1C40F', Other: '#95A5A6',
};

function ScoreRing({ score }: { score: number }) {
  const r = 18;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const color = score >= 80 ? '#34d399' : score >= 50 ? '#f59e0b' : '#f43f5e';
  return (
    <svg width="48" height="48" viewBox="0 0 48 48" style={{ transform: 'rotate(-90deg)' }}>
      <circle cx="24" cy="24" r={r} fill="none" stroke="hsl(217 33% 17%)" strokeWidth="4" />
      <circle cx="24" cy="24" r={r} fill="none" stroke={color} strokeWidth="4"
        strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
        style={{ transition: 'stroke-dashoffset 0.7s ease-out' }} />
      <text x="24" y="24" textAnchor="middle" dominantBaseline="central"
        fill="hsl(210 40% 96%)" fontSize="10" fontWeight="700"
        style={{ transform: 'rotate(90deg)', transformOrigin: '24px 24px' }}>
        {score}
      </text>
    </svg>
  );
}

const channelIcon = (ch: string) => {
  if (ch === 'Email') return <Mail className="h-3.5 w-3.5" />;
  if (ch === 'LinkedIn') return <ExternalLink className="h-3.5 w-3.5" />;
  return <Phone className="h-3.5 w-3.5" />;
};

const triggerIcon = (type: string) => {
  const map: Record<string, string> = { hire: '👤', initiative: '🚀', press: '📰', report: '📊', legal: '⚖️' };
  return map[type] ?? '📌';
};

export default function Dashboard() {
  const { selectedCompany, setSelectedContact } = useCRM();

  const { data: companyContacts = [], isLoading } = useQuery({
    queryKey: ['contacts', selectedCompany.id],
    queryFn: () => api.contacts.listByCompany(selectedCompany.id),
    enabled: !!selectedCompany.id,
  });

  const { data: triggers = [] } = useQuery({
    queryKey: ['triggers', selectedCompany.id],
    queryFn: () => api.triggers.listByCompany(selectedCompany.id),
    enabled: !!selectedCompany.id,
  });

  const { data: outreach = [] } = useQuery({
    queryKey: ['outreach', selectedCompany.id],
    queryFn: () => api.outreach.listByCompany(selectedCompany.id),
    enabled: !!selectedCompany.id,
  });

  const warmContacts = companyContacts.filter(c => c.isWarm);
  const avgScore = companyContacts.length > 0
    ? Math.round(companyContacts.reduce((s, c) => s + c.score, 0) / companyContacts.length)
    : 0;

  const deptCoverage = ALL_DEPARTMENTS.map(dept => ({
    dept,
    count: companyContacts.filter(c => c.department === dept).length,
    hasWarm: companyContacts.some(c => c.department === dept && c.isWarm),
  }));

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto">
        <Skeleton className="h-28 w-full rounded-xl" />
        <div className="grid grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="gradient-primary rounded-xl p-6 border border-white/5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 flex items-center justify-center text-2xl font-bold text-foreground">
              {selectedCompany.logoPlaceholder}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">{selectedCompany.name}</h1>
              <p className="text-sm text-muted-foreground mt-0.5">{selectedCompany.sector} · {selectedCompany.revenueBand}</p>
            </div>
          </div>
          <div className="flex gap-8">
            {[
              { value: selectedCompany.headcount.toLocaleString('fr-FR'), label: 'Collaborateurs' },
              { value: companyContacts.length, label: 'Contacts' },
              { value: warmContacts.length, label: 'Contacts chauds' },
            ].map(({ value, label }) => (
              <div key={label} className="text-center">
                <div className="text-2xl font-bold text-foreground">{value}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Score moyen', value: avgScore, icon: TrendingUp, color: 'text-primary' },
          { label: 'Contacts identifiés', value: companyContacts.length, icon: Users, color: 'text-[#4A90D9]' },
          { label: 'Événements récents', value: triggers.length, icon: Calendar, color: 'text-[#9B59B6]' },
          { label: 'Contacts chauds', value: warmContacts.length, icon: Flame, color: 'text-amber-400' },
        ].map(stat => (
          <Card key={stat.label} className="border-border/50 bg-card hover:border-primary/30 hover:shadow-card-hover transition-all duration-200">
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg bg-accent flex items-center justify-center ${stat.color}`}>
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
        <Card className="border-border/50 bg-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-foreground">Couverture par département</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {deptCoverage.map(({ dept, count, hasWarm }) => (
              <div key={dept} className="flex items-center gap-3">
                <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: DEPT_HEX[dept] }} />
                <span className="text-sm text-foreground flex-1">{dept}</span>
                <span className="text-sm font-medium text-foreground">{count}</span>
                {hasWarm && <Flame className="h-3 w-3 text-amber-400 shrink-0" />}
                <div className="w-20 h-1.5 rounded-full bg-accent overflow-hidden">
                  <div className="h-full rounded-full transition-[width] duration-700 ease-out"
                    style={{ width: `${Math.min(100, count * 25)}%`, backgroundColor: DEPT_HEX[dept] }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-foreground">Événements récents</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {triggers.length === 0 && <p className="text-xs text-muted-foreground">Aucun événement.</p>}
              {triggers.map((event, i) => (
                <div key={event.id} className="flex gap-3 animate-fade-in" style={{ animationDelay: `${i * 60}ms` }}>
                  <div className="text-lg shrink-0">{triggerIcon(event.type)}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">{event.title}</p>
                    <p className="text-xs text-muted-foreground line-clamp-2">{event.description}</p>
                    <p className="text-xs text-muted-foreground/60 mt-1">
                      {new Date(event.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-foreground">Séquence de prospection</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              {outreach.length === 0 && <p className="text-xs text-muted-foreground">Aucune suggestion.</p>}
              {outreach.slice(0, 5).map((o, i) => {
                const contact = companyContacts.find((c: Contact) => c.id === o.contactId);
                if (!contact) return null;
                return (
                  <div key={o.contactId}
                    className="flex items-center gap-3 rounded-lg p-2 -mx-2 group cursor-pointer hover:bg-accent/50 transition-colors animate-fade-in"
                    style={{ animationDelay: `${i * 60}ms` }}
                    onClick={() => setSelectedContact(contact)}>
                    <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shrink-0">{i + 1}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{contact.firstName} {contact.lastName}</p>
                      <p className="text-xs text-muted-foreground truncate">{contact.jobTitle}</p>
                    </div>
                    <div className="flex items-center gap-1 text-muted-foreground shrink-0">
                      {channelIcon(o.channel)}
                      <span className="text-xs">{o.channel}</span>
                    </div>
                    <ArrowRight className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {companyContacts.length > 0 && (
        <Card className="border-border/50 bg-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-foreground">Top contacts par score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-6 flex-wrap">
              {companyContacts.slice(0, 5).map((c, i) => (
                <div key={c.id} className="flex flex-col items-center gap-1.5 cursor-pointer group animate-fade-in"
                  style={{ animationDelay: `${i * 50}ms` }}
                  onClick={() => setSelectedContact(c)}>
                  <div className="group-hover:scale-110 transition-transform duration-200"><ScoreRing score={c.score} /></div>
                  <div className="text-center">
                    <p className="text-xs font-medium text-foreground">{c.firstName}</p>
                    <p className="text-xs text-muted-foreground truncate max-w-16">{c.department}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
