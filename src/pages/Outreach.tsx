import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useCRM } from '@/context/CRMContext';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { api } from '@/lib/api';
import { EmailComposeModal } from '@/components/crm/EmailComposeModal';
import { Contact, OutreachSuggestion } from '@/types/crm';

const STATUS_LABELS = ['À envoyer', 'En attente', 'Répondu', 'Archivé'] as const;

function hashHue(name: string): number {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) & 0xffff;
  return h % 360;
}

function Avatar({ name, size = 28 }: { name: string; size?: number }) {
  const hue = hashHue(name);
  const initials = name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  return (
    <div
      className="rounded-full flex items-center justify-center shrink-0 font-semibold"
      style={{ width: size, height: size, background: `oklch(0.6 0.2 ${hue} / 0.2)`, color: `oklch(0.75 0.2 ${hue})`, fontSize: 10 }}
    >
      {initials}
    </div>
  );
}

const channelColor = (ch: string) =>
  ch === 'Email' ? 'var(--brand)' : ch === 'LinkedIn' ? '#0A66C2' : 'var(--c-green)';

export default function OutreachPage() {
  const { selectedCompany } = useCRM();
  const currentUser = useCurrentUser();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [statuses, setStatuses] = useState<Record<string, number>>({});
  const [composeItem, setComposeItem] = useState<{ contact: Contact; suggestion: OutreachSuggestion } | null>(null);

  const { data: contacts = [] } = useQuery({
    queryKey: ['contacts', selectedCompany.id],
    queryFn: () => api.contacts.listByCompany(selectedCompany.id),
    enabled: !!selectedCompany.id,
  });

  const { data: outreach = [] } = useQuery({
    queryKey: ['outreach', selectedCompany.id],
    queryFn: () => api.outreach.listByCompany(selectedCompany.id),
    enabled: !!selectedCompany.id,
  });

  const items = outreach
    .map(o => ({ ...o, contact: contacts.find(c => c.id === o.contactId) }))
    .filter((o): o is OutreachSuggestion & { contact: Contact } => !!o.contact);

  const activeItem = items.find(i => i.contactId === activeId);

  return (
    <div className="flex h-full overflow-hidden">
      {/* List */}
      <div className="w-80 shrink-0 flex flex-col overflow-y-auto" style={{ borderRight: '1px solid var(--brd)' }}>
        <div className="px-5 py-4 shrink-0" style={{ borderBottom: '1px solid var(--brd)' }}>
          <p className="text-[13px] font-semibold" style={{ color: 'var(--tx)', letterSpacing: '-0.2px' }}>Séquences outreach</p>
          <p className="text-[11px] font-mono mt-0.5" style={{ color: 'var(--tx3)' }}>
            {items.length} contacts · {selectedCompany.name}
          </p>
        </div>
        <div className="flex-1 p-3 space-y-1">
          {items.length === 0 && (
            <p className="px-3 py-4 text-[12px]" style={{ color: 'var(--tx3)' }}>Aucune séquence.</p>
          )}
          {items.map(item => {
            const statusIdx = statuses[item.contactId] ?? 0;
            const isActive = activeId === item.contactId;
            const scoreColor = item.contact.score >= 80 ? 'var(--c-green)' : item.contact.score >= 50 ? 'var(--c-amber)' : 'var(--c-red)';
            return (
              <button
                key={item.contactId}
                onClick={() => setActiveId(item.contactId)}
                className="w-full flex items-start gap-3 p-3 rounded-[8px] text-left transition-all"
                style={isActive ? {
                  background: 'color-mix(in oklch, var(--brand) 10%, transparent)',
                  border: '1px solid color-mix(in oklch, var(--brand) 25%, transparent)',
                } : { background: 'transparent', border: '1px solid transparent' }}
                onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = 'var(--bg3)'; }}
                onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
              >
                <Avatar name={`${item.contact.firstName} ${item.contact.lastName}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-[12px] font-medium truncate" style={{ color: 'var(--tx)' }}>
                    {item.contact.firstName} {item.contact.lastName}
                  </p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="text-[10px] font-mono" style={{ color: channelColor(item.channel) }}>{item.channel}</span>
                    <span style={{ color: 'var(--tx3)', fontSize: 10 }}>·</span>
                    <span
                      className="text-[10px] font-mono"
                      style={{ color: statusIdx === 2 ? 'var(--c-green)' : statusIdx === 1 ? 'var(--c-amber)' : 'var(--tx3)' }}
                    >
                      {STATUS_LABELS[statusIdx]}
                    </span>
                  </div>
                </div>
                <span className="text-[12px] font-mono shrink-0" style={{ color: scoreColor }}>{item.contact.score}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Detail */}
      {activeItem ? (
        <div className="flex-1 flex flex-col overflow-y-auto p-6 gap-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <Avatar name={`${activeItem.contact.firstName} ${activeItem.contact.lastName}`} size={40} />
              <div>
                <p className="text-[14px] font-semibold" style={{ color: 'var(--tx)' }}>
                  {activeItem.contact.firstName} {activeItem.contact.lastName}
                </p>
                <p className="text-[12px]" style={{ color: 'var(--tx2)' }}>{activeItem.contact.jobTitle}</p>
                {activeItem.contact.isWarm && (
                  <p className="text-[11px] font-mono" style={{ color: 'var(--c-amber)' }}>🔥 {activeItem.contact.warmConnection}</p>
                )}
              </div>
            </div>
            <button
              onClick={() => setComposeItem({ contact: activeItem.contact, suggestion: activeItem })}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-[13px] font-semibold transition-all"
              style={{ background: 'var(--brand)', color: 'white' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.opacity = '0.85'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.opacity = '1'; }}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m22 2-7 20-4-9-9-4 20-7z"/><path d="M22 2 11 13"/></svg>
              Envoyer
            </button>
          </div>

          {/* Status stepper */}
          <div className="flex rounded-[10px] overflow-hidden" style={{ border: '1px solid var(--brd)' }}>
            {STATUS_LABELS.map((label, i) => {
              const statusIdx = statuses[activeItem.contactId] ?? 0;
              const isSelected = i === statusIdx;
              return (
                <button
                  key={label}
                  onClick={() => setStatuses(s => ({ ...s, [activeItem.contactId]: i }))}
                  className="flex-1 py-2.5 text-[12px] font-medium transition-all text-center"
                  style={isSelected ? {
                    background: i === 2
                      ? 'color-mix(in oklch, var(--c-green) 15%, transparent)'
                      : 'color-mix(in oklch, var(--brand) 15%, transparent)',
                    color: i === 2 ? 'var(--c-green)' : 'var(--brand)',
                    borderRight: i < STATUS_LABELS.length - 1 ? '1px solid var(--brd)' : 'none',
                  } : {
                    background: 'var(--bg2)', color: 'var(--tx3)',
                    borderRight: i < STATUS_LABELS.length - 1 ? '1px solid var(--brd)' : 'none',
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* Message preview */}
          <div className="rounded-[10px] overflow-hidden" style={{ background: 'var(--bg2)', border: '1px solid var(--brd)' }}>
            <div className="px-5 py-3.5 flex items-center justify-between" style={{ borderBottom: '1px solid var(--brd)' }}>
              <p className="text-[12px] font-semibold" style={{ color: 'var(--tx)' }}>{activeItem.subject}</p>
              <span
                className="text-[11px] font-mono px-2 py-0.5 rounded"
                style={{ background: `${channelColor(activeItem.channel)}18`, color: channelColor(activeItem.channel) }}
              >
                {activeItem.channel}
              </span>
            </div>
            <pre
              className="px-5 py-4 text-[12px] leading-relaxed whitespace-pre-wrap font-mono"
              style={{ color: 'var(--tx2)' }}
            >
              {activeItem.message}
            </pre>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center">
          <p className="text-[13px]" style={{ color: 'var(--tx3)' }}>Sélectionner une séquence</p>
        </div>
      )}

      {composeItem && (
        <EmailComposeModal
          currentUser={currentUser}
          target={composeItem.contact}
          connType="works_with"
          outreachSuggestion={composeItem.suggestion}
          onClose={() => setComposeItem(null)}
        />
      )}
    </div>
  );
}
