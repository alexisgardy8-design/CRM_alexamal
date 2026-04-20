import { useQuery } from '@tanstack/react-query';
import { useCRM } from '@/context/CRMContext';
import { api } from '@/lib/api';
import { Skeleton } from '@/components/ui/skeleton';
import { Users, TrendingUp, Calendar, Flame, Mail, ExternalLink, Phone, ArrowUpRight } from 'lucide-react';
import { Department, Contact } from '@/types/crm';

const ALL_DEPARTMENTS: Department[] = ['HR', 'Legal', 'RSE', 'C-Suite', 'Management'];

const DEPT_HEX: Record<string, string> = {
  HR: '#4A90D9', Legal: '#9B59B6', RSE: '#2ECC71',
  'C-Suite': '#E67E22', Management: '#F1C40F', Other: '#95A5A6',
};

function hashHue(name: string): number {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) & 0xffff;
  return h % 360;
}

function Avatar({ name, size = 32 }: { name: string; size?: number }) {
  const hue = hashHue(name);
  const initials = name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  return (
    <div
      className="rounded-full flex items-center justify-center shrink-0 font-semibold"
      style={{
        width: size, height: size,
        background: `oklch(0.6 0.2 ${hue} / 0.2)`,
        color: `oklch(0.75 0.2 ${hue})`,
        fontSize: size <= 28 ? 10 : 11,
      }}
    >
      {initials}
    </div>
  );
}

function ScoreBar({ score }: { score: number }) {
  const color = score >= 80 ? 'var(--c-green)' : score >= 50 ? 'var(--c-amber)' : 'var(--c-red)';
  return (
    <div className="flex items-center gap-1.5">
      <div className="w-14 h-1 rounded-full overflow-hidden" style={{ background: 'var(--bg4)' }}>
        <div className="h-full rounded-full" style={{ width: `${score}%`, background: color }} />
      </div>
      <span className="font-mono text-[12px]" style={{ color: 'var(--tx2)' }}>{score}</span>
    </div>
  );
}

const channelIcon = (ch: string) => {
  if (ch === 'Email')    return <Mail className="h-3.5 w-3.5" />;
  if (ch === 'LinkedIn') return <ExternalLink className="h-3.5 w-3.5" />;
  return <Phone className="h-3.5 w-3.5" />;
};

const TRIGGER_DOTS: Record<string, string> = {
  hire: 'var(--c-green)', initiative: 'var(--brand)',
  press: 'var(--tx2)', report: 'var(--c-amber)', legal: 'var(--c-red)',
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
      <div className="space-y-4 max-w-7xl mx-auto">
        <Skeleton className="h-24 w-full rounded-[10px]" />
        <div className="grid grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-20 rounded-[10px]" />)}
        </div>
      </div>
    );
  }

  const stats = [
    { label: 'Score moyen',         value: avgScore,               icon: TrendingUp, delta: null },
    { label: 'Contacts identifiés', value: companyContacts.length, icon: Users,      delta: null },
    { label: 'Événements récents',  value: triggers.length,        icon: Calendar,   delta: null },
    { label: 'Contacts chauds',     value: warmContacts.length,    icon: Flame,      delta: null },
  ];

  return (
    <div className="space-y-4 max-w-7xl mx-auto">

      {/* Hero card */}
      <div
        className="rounded-[10px] p-5"
        style={{ background: 'var(--bg2)', border: '1px solid var(--brd)' }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div
              className="w-12 h-12 rounded-[10px] flex items-center justify-center text-xl font-bold shrink-0"
              style={{ background: 'var(--bg3)', color: 'var(--tx)' }}
            >
              {selectedCompany.logoPlaceholder}
            </div>
            <div>
              <h1 className="text-[15px] font-semibold" style={{ color: 'var(--tx)', letterSpacing: '-0.3px' }}>
                {selectedCompany.name}
              </h1>
              <p className="text-[12px] font-mono mt-0.5" style={{ color: 'var(--tx3)' }}>
                {selectedCompany.sector} · {selectedCompany.revenueBand}
              </p>
            </div>
          </div>
          <div className="flex gap-8">
            {[
              { value: selectedCompany.headcount.toLocaleString('fr-FR'), label: 'Collaborateurs' },
              { value: companyContacts.length, label: 'Contacts' },
              { value: warmContacts.length, label: 'Chauds' },
            ].map(({ value, label }) => (
              <div key={label} className="text-right">
                <div className="text-[22px] font-semibold font-mono" style={{ color: 'var(--tx)', letterSpacing: '-0.5px' }}>{value}</div>
                <div className="text-[11px] font-mono uppercase tracking-[0.6px]" style={{ color: 'var(--tx3)' }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div
            key={stat.label}
            className="p-5 rounded-[10px] animate-fade-in"
            style={{
              background: 'var(--bg2)',
              border: '1px solid var(--brd)',
              animationDelay: `${i * 40}ms`,
            }}
          >
            <p className="text-[11px] font-mono uppercase tracking-[0.8px] mb-2" style={{ color: 'var(--tx3)' }}>{stat.label}</p>
            <div className="flex items-end justify-between">
              <span className="text-[28px] font-semibold font-mono leading-none" style={{ color: 'var(--tx)', letterSpacing: '-1px' }}>
                {stat.value}
              </span>
              <stat.icon className="h-4 w-4" style={{ color: 'var(--tx3)' }} />
            </div>
          </div>
        ))}
      </div>

      {/* Three columns */}
      <div className="grid grid-cols-3 gap-4">
        {/* Dept coverage */}
        <div className="rounded-[10px] overflow-hidden" style={{ background: 'var(--bg2)', border: '1px solid var(--brd)' }}>
          <div className="px-5 py-4" style={{ borderBottom: '1px solid var(--brd)' }}>
            <p className="text-[13px] font-semibold" style={{ color: 'var(--tx)', letterSpacing: '-0.2px' }}>Couverture départements</p>
          </div>
          <div className="px-5 py-4 space-y-3">
            {deptCoverage.map(({ dept, count, hasWarm }) => (
              <div key={dept} className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full shrink-0" style={{ background: DEPT_HEX[dept] }} />
                <span className="text-[13px] flex-1" style={{ color: 'var(--tx)' }}>{dept}</span>
                <span className="text-[12px] font-mono" style={{ color: 'var(--tx2)' }}>{count}</span>
                {hasWarm && <Flame className="h-3 w-3 shrink-0" style={{ color: 'var(--c-amber)' }} />}
                <div className="w-16 h-1 rounded-full overflow-hidden" style={{ background: 'var(--bg4)' }}>
                  <div className="h-full rounded-full" style={{ width: `${Math.min(100, count * 25)}%`, background: DEPT_HEX[dept] }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Triggers */}
        <div className="rounded-[10px] overflow-hidden" style={{ background: 'var(--bg2)', border: '1px solid var(--brd)' }}>
          <div className="px-5 py-4" style={{ borderBottom: '1px solid var(--brd)' }}>
            <p className="text-[13px] font-semibold" style={{ color: 'var(--tx)', letterSpacing: '-0.2px' }}>Événements récents</p>
          </div>
          <div className="px-5 py-4 space-y-3">
            {triggers.length === 0 && <p className="text-[12px]" style={{ color: 'var(--tx3)' }}>Aucun événement.</p>}
            {triggers.map((event, i) => (
              <div key={event.id} className="flex gap-3 animate-fade-in" style={{ animationDelay: `${i * 40}ms` }}>
                <div
                  className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                  style={{ background: TRIGGER_DOTS[event.type] ?? 'var(--tx3)' }}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-medium truncate" style={{ color: 'var(--tx)' }}>{event.title}</p>
                  <p className="text-[12px] line-clamp-1" style={{ color: 'var(--tx2)' }}>{event.description}</p>
                  <p className="text-[11px] font-mono mt-0.5" style={{ color: 'var(--tx3)' }}>
                    {new Date(event.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Outreach */}
        <div className="rounded-[10px] overflow-hidden" style={{ background: 'var(--bg2)', border: '1px solid var(--brd)' }}>
          <div className="px-5 py-4" style={{ borderBottom: '1px solid var(--brd)' }}>
            <p className="text-[13px] font-semibold" style={{ color: 'var(--tx)', letterSpacing: '-0.2px' }}>Séquence prospection</p>
          </div>
          <div className="px-5 py-4 space-y-1">
            {outreach.length === 0 && <p className="text-[12px]" style={{ color: 'var(--tx3)' }}>Aucune suggestion.</p>}
            {outreach.slice(0, 5).map((o, i) => {
              const contact = companyContacts.find((c: Contact) => c.id === o.contactId);
              if (!contact) return null;
              return (
                <button
                  key={o.contactId}
                  className="w-full flex items-center gap-3 rounded-lg px-3 py-2 -mx-3 text-left transition-all animate-fade-in"
                  style={{ animationDelay: `${i * 40}ms` }}
                  onClick={() => setSelectedContact(contact)}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--bg3)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = ''; }}
                >
                  <span
                    className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono font-semibold shrink-0"
                    style={{
                      background: 'color-mix(in oklch, var(--brand) 12%, transparent)',
                      color: 'var(--brand)',
                    }}
                  >
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium truncate" style={{ color: 'var(--tx)' }}>{contact.firstName} {contact.lastName}</p>
                    <p className="text-[11px] font-mono truncate" style={{ color: 'var(--tx3)' }}>{contact.jobTitle}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0" style={{ color: 'var(--tx3)' }}>
                    {channelIcon(o.channel)}
                    <span className="text-[11px] font-mono">{o.channel}</span>
                  </div>
                  <ArrowUpRight className="h-3 w-3 shrink-0 opacity-0 group-hover:opacity-60" style={{ color: 'var(--tx3)' }} />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Top contacts table */}
      {companyContacts.length > 0 && (
        <div className="rounded-[10px] overflow-hidden" style={{ background: 'var(--bg2)', border: '1px solid var(--brd)' }}>
          <div className="px-5 py-4" style={{ borderBottom: '1px solid var(--brd)' }}>
            <p className="text-[13px] font-semibold" style={{ color: 'var(--tx)', letterSpacing: '-0.2px' }}>Top contacts par score</p>
          </div>
          <table className="w-full border-collapse">
            <thead>
              <tr>
                {['Contact', 'Titre', 'Département', 'Séniorité', 'Score'].map(h => (
                  <th
                    key={h}
                    className="px-5 pb-3 pt-3 text-left text-[11px] font-mono uppercase tracking-[0.8px]"
                    style={{ color: 'var(--tx3)' }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {companyContacts.slice(0, 5).map((c, i) => (
                <tr
                  key={c.id}
                  className="cursor-pointer transition-colors animate-fade-in"
                  style={{
                    borderTop: '1px solid var(--brd)',
                    animationDelay: `${i * 40}ms`,
                  }}
                  onClick={() => setSelectedContact(c)}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--bg3)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = ''; }}
                >
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2.5">
                      <Avatar name={`${c.firstName} ${c.lastName}`} size={26} />
                      <span className="text-[13px] font-medium" style={{ color: 'var(--tx)' }}>{c.firstName} {c.lastName}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-[12px] max-w-48 truncate" style={{ color: 'var(--tx2)' }}>{c.jobTitle}</td>
                  <td className="px-5 py-3">
                    <span
                      className="px-2 py-0.5 rounded text-[11px] font-mono font-medium"
                      style={{ background: `${DEPT_HEX[c.department] ?? '#95A5A6'}20`, color: DEPT_HEX[c.department] ?? '#95A5A6' }}
                    >
                      {c.department}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-[12px] font-mono" style={{ color: 'var(--tx2)' }}>{c.seniorityLevel}</td>
                  <td className="px-5 py-3">
                    <ScoreBar score={c.score} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
