import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useCRM } from '@/context/CRMContext';
import { api } from '@/lib/api';
import { Skeleton } from '@/components/ui/skeleton';
import { Flame } from 'lucide-react';
import type { Company } from '@/types/crm';

const DEPT_HEX: Record<string, string> = {
  HR: '#4A90D9', Legal: '#9B59B6', RSE: '#2ECC71',
  'C-Suite': '#E67E22', Management: '#F1C40F', Other: '#95A5A6',
};

const CHANNEL_COLOR: Record<string, string> = {
  LinkedIn: '#0A66C2',
  Email: '#2ECC71',
  Phone: '#E67E22',
};

const TRIGGER_TYPE_LABEL: Record<string, string> = {
  hire: 'Recrutement', initiative: 'Initiative', press: 'Presse', legal: 'Juridique', report: 'Rapport',
};

const TRIGGER_TYPE_COLOR: Record<string, string> = {
  hire: 'var(--c-green)', initiative: 'var(--brand)',
  press: 'var(--tx2)', report: 'var(--c-amber)', legal: 'var(--c-red)',
};

function hashHue(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) & 0xffff;
  return h % 360;
}

function CompanyInitials({ name, size = 32 }: { name: string; size?: number }) {
  const hue = hashHue(name);
  return (
    <div
      className="rounded-lg flex items-center justify-center shrink-0 font-bold"
      style={{
        width: size, height: size,
        background: `oklch(0.6 0.2 ${hue} / 0.15)`,
        color: `oklch(0.75 0.2 ${hue})`,
        fontSize: size <= 32 ? 12 : 18,
      }}
    >
      {name[0]}
    </div>
  );
}

export default function CompaniesPage() {
  const { selectedCompany, setSelectedCompany } = useCRM();
  const navigate = useNavigate();
  const [tab, setTab] = useState('overview');

  const { data: companies = [], isLoading: loadingCompanies } = useQuery({
    queryKey: ['companies'],
    queryFn: api.companies.list,
  });

  useEffect(() => {
    if (companies.length > 0 && !selectedCompany.id) {
      setSelectedCompany(companies[0]);
    }
  }, [companies, selectedCompany.id, setSelectedCompany]);

  const { data: contacts = [], isLoading: loadingContacts } = useQuery({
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

  const warmContacts = contacts.filter(c => c.isWarm);
  const avgScore = contacts.length > 0
    ? Math.round(contacts.reduce((s, c) => s + c.score, 0) / contacts.length)
    : 0;
  const scoreColor = avgScore >= 80 ? 'var(--c-green)' : avgScore >= 50 ? 'var(--c-amber)' : 'var(--c-red)';

  const deptCoverage = ['HR', 'Legal', 'RSE', 'C-Suite', 'Management'].map(dept => ({
    dept,
    count: contacts.filter(c => c.department === dept).length,
    hot:   contacts.filter(c => c.department === dept && c.isWarm).length,
  }));

  const sequence = outreach
    .map(o => ({ ...o, contact: contacts.find(c => c.id === o.contactId) }))
    .filter((o): o is typeof o & { contact: NonNullable<typeof o['contact']> } => !!o.contact)
    .sort((a, b) => a.priority - b.priority);

  const TABS = [
    { id: 'overview',    label: 'Vue générale'  },
    { id: 'triggers',    label: 'Déclencheurs'  },
    { id: 'sequence',    label: 'Séquence'       },
  ];

  return (
    <div className="flex h-full gap-0 overflow-hidden">
      {/* Company list */}
      <div
        className="w-[260px] shrink-0 flex flex-col overflow-hidden"
        style={{ borderRight: '1px solid var(--brd)' }}
      >
        <div className="px-4 py-4 shrink-0" style={{ borderBottom: '1px solid var(--brd)' }}>
          <p className="text-[13px] font-semibold" style={{ color: 'var(--tx)', letterSpacing: '-0.2px' }}>Entreprises</p>
          <p className="text-[11px] font-mono mt-0.5" style={{ color: 'var(--tx3)' }}>
            {companies.length} cibles identifiées
          </p>
        </div>
        <div className="flex-1 overflow-y-auto p-2">
          {loadingCompanies
            ? [...Array(5)].map((_, i) => <Skeleton key={i} className="h-16 rounded-[8px] mb-1.5" />)
            : companies.map(c => (
              <button
                key={c.id}
                onClick={() => { setSelectedCompany(c); setTab('overview'); }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-[8px] text-left transition-all mb-0.5"
                style={selectedCompany.id === c.id ? {
                  background: 'color-mix(in oklch, var(--brand) 10%, transparent)',
                  border: '1px solid color-mix(in oklch, var(--brand) 25%, transparent)',
                } : {
                  background: 'transparent', border: '1px solid transparent',
                }}
                onMouseEnter={e => {
                  if (selectedCompany.id !== c.id)
                    (e.currentTarget as HTMLElement).style.background = 'var(--bg3)';
                }}
                onMouseLeave={e => {
                  if (selectedCompany.id !== c.id)
                    (e.currentTarget as HTMLElement).style.background = 'transparent';
                }}
              >
                <CompanyInitials name={c.name} size={30} />
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-medium truncate" style={{ color: 'var(--tx)' }}>{c.name}</p>
                  <p className="text-[11px] font-mono truncate" style={{ color: 'var(--tx3)' }}>{c.sector}</p>
                </div>
              </button>
            ))
          }
        </div>
      </div>

      {/* Detail panel */}
      {!selectedCompany.id ? (
        <div className="flex-1 flex items-center justify-center">
          <p className="text-[13px]" style={{ color: 'var(--tx3)' }}>Sélectionnez une entreprise</p>
        </div>
      ) : (
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Company header */}
          <div
            className="px-6 py-5 shrink-0"
            style={{ borderBottom: '1px solid var(--brd)', background: 'var(--bg2)' }}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <CompanyInitials name={selectedCompany.name} size={44} />
                <div>
                  <h2 className="text-[16px] font-semibold" style={{ color: 'var(--tx)', letterSpacing: '-0.3px' }}>
                    {selectedCompany.name}
                  </h2>
                  <p className="text-[12px] font-mono mt-0.5" style={{ color: 'var(--tx3)' }}>
                    {selectedCompany.sector} · {selectedCompany.revenueBand}
                  </p>
                </div>
              </div>
              <div className="flex gap-8">
                {[
                  { v: selectedCompany.headcount.toLocaleString('fr-FR'), l: 'Collaborateurs' },
                  { v: loadingContacts ? '—' : contacts.length,           l: 'Contacts'       },
                  { v: loadingContacts ? '—' : warmContacts.length,       l: 'Chauds'         },
                ].map(k => (
                  <div key={k.l} className="text-right">
                    <div className="text-[20px] font-semibold font-mono" style={{ color: 'var(--tx)', letterSpacing: '-0.5px' }}>{k.v}</div>
                    <div className="text-[10px] font-mono uppercase tracking-[0.6px]" style={{ color: 'var(--tx3)' }}>{k.l}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Score bar + actions */}
            {!loadingContacts && contacts.length > 0 && (
              <div className="flex items-center gap-4 mt-4 pt-4" style={{ borderTop: '1px solid var(--brd)' }}>
                <div className="flex items-center gap-2.5">
                  <span className="text-[11px] font-mono" style={{ color: 'var(--tx3)' }}>Score moyen</span>
                  <span className="text-[20px] font-semibold font-mono" style={{ color: scoreColor }}>{avgScore}</span>
                </div>
                <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg4)' }}>
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${avgScore}%`, background: scoreColor }}
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => navigate('/prospecting')}
                    className="px-3.5 py-1.5 rounded-lg text-[12px] font-semibold transition-all"
                    style={{ background: 'var(--brand)', color: '#fff', border: 'none', cursor: 'pointer' }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.opacity = '0.85'; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.opacity = '1'; }}
                  >
                    Prospection →
                  </button>
                  <button
                    onClick={() => navigate('/network')}
                    className="px-3.5 py-1.5 rounded-lg text-[12px] font-medium transition-all"
                    style={{ background: 'var(--bg3)', color: 'var(--tx2)', border: '1px solid var(--brd)', cursor: 'pointer' }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--bg4)'; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'var(--bg3)'; }}
                  >
                    Réseau →
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Tabs */}
          <div className="flex gap-1.5 px-6 py-3 shrink-0" style={{ borderBottom: '1px solid var(--brd)', background: 'var(--bg2)' }}>
            {TABS.map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className="px-3 py-1.5 rounded-lg text-[12.5px] font-medium transition-all"
                style={tab === t.id ? {
                  background: 'color-mix(in oklch, var(--brand) 15%, transparent)',
                  color: 'var(--brand)',
                  border: '1px solid color-mix(in oklch, var(--brand) 30%, transparent)',
                } : {
                  background: 'transparent', color: 'var(--tx2)', border: '1px solid transparent',
                }}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="flex-1 overflow-y-auto p-6">
            {tab === 'overview' && (
              <div className="grid grid-cols-2 gap-4">
                {/* Dept coverage */}
                <div className="rounded-[10px] p-5" style={{ background: 'var(--bg2)', border: '1px solid var(--brd)' }}>
                  <p className="text-[13px] font-semibold mb-4" style={{ color: 'var(--tx)', letterSpacing: '-0.2px' }}>
                    Couverture par département
                  </p>
                  <div className="space-y-3">
                    {deptCoverage.map(d => (
                      <div key={d.dept} className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full shrink-0" style={{ background: DEPT_HEX[d.dept] }} />
                        <span className="text-[12.5px] flex-1" style={{ color: 'var(--tx)' }}>{d.dept}</span>
                        <span className="text-[12px] font-mono" style={{ color: 'var(--tx2)' }}>{d.count}</span>
                        {d.hot > 0 && <Flame className="h-3 w-3 shrink-0" style={{ color: 'var(--c-amber)' }} />}
                        <div className="w-16 h-1 rounded-full overflow-hidden" style={{ background: 'var(--bg4)' }}>
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${Math.min(100, d.count * 25)}%`, background: DEPT_HEX[d.dept] }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Sequence preview */}
                <div className="rounded-[10px] p-5" style={{ background: 'var(--bg2)', border: '1px solid var(--brd)' }}>
                  <p className="text-[13px] font-semibold mb-4" style={{ color: 'var(--tx)', letterSpacing: '-0.2px' }}>
                    Séquence de prospection
                  </p>
                  {sequence.length === 0 ? (
                    <p className="text-[12px]" style={{ color: 'var(--tx3)' }}>Aucune séquence disponible.</p>
                  ) : (
                    <div className="space-y-3">
                      {sequence.slice(0, 4).map((o, i) => (
                        <div key={o.contactId} className="flex items-center gap-3">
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
                            <p className="text-[12.5px] font-medium truncate" style={{ color: 'var(--tx)' }}>
                              {o.contact.firstName} {o.contact.lastName}
                            </p>
                            <p className="text-[11px] font-mono truncate" style={{ color: 'var(--tx3)' }}>{o.contact.jobTitle}</p>
                          </div>
                          <span
                            className="text-[10px] font-mono px-2 py-0.5 rounded shrink-0 font-semibold"
                            style={{
                              background: `${CHANNEL_COLOR[o.channel] ?? '#4A5670'}18`,
                              color: CHANNEL_COLOR[o.channel] ?? 'var(--tx3)',
                            }}
                          >
                            {o.channel}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === 'triggers' && (
              <div className="space-y-3">
                {triggers.length === 0 ? (
                  <p className="text-[13px]" style={{ color: 'var(--tx3)' }}>Aucun événement déclencheur.</p>
                ) : triggers.map((t, i) => (
                  <div
                    key={t.id}
                    className="rounded-[10px] px-5 py-4 animate-fade-in"
                    style={{ background: 'var(--bg2)', border: '1px solid var(--brd)', animationDelay: `${i * 40}ms` }}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex gap-3">
                        <div
                          className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                          style={{ background: TRIGGER_TYPE_COLOR[t.type] ?? 'var(--tx3)' }}
                        />
                        <div>
                          <p className="text-[13px] font-medium" style={{ color: 'var(--tx)' }}>{t.title}</p>
                          <p className="text-[12px] mt-0.5" style={{ color: 'var(--tx2)' }}>{t.description}</p>
                          <p className="text-[11px] font-mono mt-1" style={{ color: 'var(--tx3)' }}>
                            {new Date(t.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                          </p>
                        </div>
                      </div>
                      <span
                        className="text-[10px] font-mono px-2 py-0.5 rounded shrink-0 font-semibold"
                        style={{
                          background: `${TRIGGER_TYPE_COLOR[t.type]}18`,
                          color: TRIGGER_TYPE_COLOR[t.type] ?? 'var(--tx3)',
                        }}
                      >
                        {TRIGGER_TYPE_LABEL[t.type] ?? t.type}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === 'sequence' && (
              <div className="rounded-[10px] overflow-hidden" style={{ background: 'var(--bg2)', border: '1px solid var(--brd)' }}>
                <div className="px-5 py-4" style={{ borderBottom: '1px solid var(--brd)' }}>
                  <p className="text-[13px] font-semibold" style={{ color: 'var(--tx)', letterSpacing: '-0.2px' }}>
                    Séquence de prospection complète
                  </p>
                </div>
                <div>
                  {sequence.length === 0 ? (
                    <p className="px-5 py-4 text-[12px]" style={{ color: 'var(--tx3)' }}>Aucune séquence disponible.</p>
                  ) : sequence.map((o, i) => (
                    <div
                      key={o.contactId}
                      className="flex items-center gap-4 px-5 py-3.5 transition-colors"
                      style={{ borderTop: i > 0 ? '1px solid var(--brd)' : 'none' }}
                      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--bg3)'; }}
                      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = ''; }}
                    >
                      <div
                        className="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-mono font-semibold shrink-0"
                        style={{
                          background: 'color-mix(in oklch, var(--brand) 12%, transparent)',
                          color: 'var(--brand)',
                        }}
                      >
                        {o.priority}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-medium" style={{ color: 'var(--tx)' }}>
                          {o.contact.firstName} {o.contact.lastName}
                        </p>
                        <p className="text-[11px] font-mono" style={{ color: 'var(--tx3)' }}>{o.contact.jobTitle}</p>
                      </div>
                      <span
                        className="text-[11px] font-mono px-2.5 py-0.5 rounded font-semibold shrink-0"
                        style={{
                          background: `${CHANNEL_COLOR[o.channel] ?? '#4A5670'}18`,
                          color: CHANNEL_COLOR[o.channel] ?? 'var(--tx3)',
                        }}
                      >
                        {o.channel}
                      </span>
                      {i === 0 && (
                        <span
                          className="text-[10px] font-mono px-2 py-0.5 rounded font-semibold shrink-0"
                          style={{ background: 'color-mix(in oklch, var(--c-amber) 15%, transparent)', color: 'var(--c-amber)' }}
                        >
                          Priorité #1
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
