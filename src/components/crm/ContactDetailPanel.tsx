import { Contact } from '@/types/crm';
import { X, Mail, ExternalLink, Flame, TrendingUp } from 'lucide-react';

const DEPT_HEX: Record<string, string> = {
  HR: '#4A90D9', Legal: '#9B59B6', RSE: '#2ECC71',
  'C-Suite': '#E67E22', Management: '#F1C40F', Other: '#95A5A6',
};

function hashHue(name: string): number {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) & 0xffff;
  return h % 360;
}

interface Props {
  contact: Contact;
  onClose: () => void;
}

export function ContactDetailPanel({ contact, onClose }: Props) {
  const hue = hashHue(`${contact.firstName} ${contact.lastName}`);
  const deptColor = DEPT_HEX[contact.department] ?? '#95A5A6';
  const scoreColor = contact.score >= 80 ? 'var(--c-green)' : contact.score >= 50 ? 'var(--c-amber)' : 'var(--c-red)';
  const initials = `${contact.firstName[0] ?? ''}${contact.lastName[0] ?? ''}`.toUpperCase();

  return (
    <div
      className="w-80 shrink-0 flex flex-col h-full overflow-y-auto animate-slide-in"
      style={{ background: 'var(--bg2)', borderLeft: '1px solid var(--brd)' }}
    >
      {/* Header */}
      <div className="px-5 py-4 flex items-center justify-between" style={{ borderBottom: '1px solid var(--brd)' }}>
        <p className="text-[13px] font-semibold" style={{ color: 'var(--tx)', letterSpacing: '-0.2px' }}>Détails du contact</p>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg transition-all"
          style={{ color: 'var(--tx3)' }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--bg3)'; (e.currentTarget as HTMLElement).style.color = 'var(--tx)'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = ''; (e.currentTarget as HTMLElement).style.color = 'var(--tx3)'; }}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="px-5 py-4 space-y-5">
        {/* Avatar + name */}
        <div className="flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 text-[14px] font-semibold"
            style={{
              background: `oklch(0.6 0.2 ${hue} / 0.2)`,
              color: `oklch(0.75 0.2 ${hue})`,
            }}
          >
            {initials}
          </div>
          <div>
            <p className="text-[14px] font-semibold" style={{ color: 'var(--tx)', letterSpacing: '-0.2px' }}>
              {contact.firstName} {contact.lastName}
            </p>
            <p className="text-[12px] mt-0.5" style={{ color: 'var(--tx2)' }}>{contact.jobTitle}</p>
          </div>
        </div>

        {/* Score */}
        <div className="p-4 rounded-[10px]" style={{ background: 'var(--bg3)' }}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-mono uppercase tracking-[0.6px] flex items-center gap-1" style={{ color: 'var(--tx3)' }}>
              <TrendingUp className="h-3 w-3" /> Score de pertinence
            </span>
            <span className="text-[22px] font-bold font-mono leading-none" style={{ color: scoreColor }}>
              {contact.score}
            </span>
          </div>
          <div className="h-1 rounded-full overflow-hidden" style={{ background: 'var(--bg4)' }}>
            <div className="h-full rounded-full" style={{ width: `${contact.score}%`, background: scoreColor }} />
          </div>
        </div>

        {/* Info rows */}
        <div className="space-y-2.5">
          {[
            { label: 'Département', value: (
              <span
                className="px-2 py-0.5 rounded text-[11px] font-mono font-medium"
                style={{ background: `${deptColor}20`, color: deptColor }}
              >{contact.department}</span>
            )},
            { label: 'Séniorité', value: <span className="text-[12px] font-mono" style={{ color: 'var(--tx)' }}>{contact.seniorityLevel}</span> },
            { label: 'Pertinence', value: (
              <span
                className="px-2 py-0.5 rounded text-[11px] font-mono font-medium"
                style={contact.relevance === 'High'
                  ? { background: 'color-mix(in oklch, var(--c-green) 12%, transparent)', color: 'var(--c-green)' }
                  : contact.relevance === 'Medium'
                  ? { background: 'color-mix(in oklch, var(--c-amber) 12%, transparent)', color: 'var(--c-amber)' }
                  : { background: 'var(--bg4)', color: 'var(--tx3)' }}
              >{contact.relevance}</span>
            )},
          ].map(({ label, value }) => (
            <div key={label} className="flex items-center justify-between">
              <span className="text-[12px]" style={{ color: 'var(--tx3)' }}>{label}</span>
              {value}
            </div>
          ))}
          {contact.isWarm && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg" style={{ background: 'color-mix(in oklch, var(--c-amber) 10%, transparent)' }}>
              <Flame className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--c-amber)' }} />
              <div>
                <p className="text-[12px] font-medium" style={{ color: 'var(--c-amber)' }}>Contact chaud</p>
                {contact.warmConnection && <p className="text-[11px] font-mono" style={{ color: 'var(--tx3)' }}>{contact.warmConnection}</p>}
              </div>
            </div>
          )}
        </div>

        {/* Contacts */}
        <div className="space-y-2">
          <p className="text-[11px] font-mono uppercase tracking-[0.8px]" style={{ color: 'var(--tx3)' }}>Coordonnées</p>
          <a
            href={`mailto:${contact.email}`}
            className="flex items-center gap-2 text-[12px] font-mono transition-all"
            style={{ color: 'var(--tx2)' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = 'var(--brand)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = 'var(--tx2)'; }}
          >
            <Mail className="h-3.5 w-3.5 shrink-0" />{contact.email}
          </a>
          {contact.linkedinUrl && (
            <a
              href={contact.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-[12px] transition-all"
              style={{ color: 'var(--tx2)' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = 'var(--brand)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = 'var(--tx2)'; }}
            >
              <ExternalLink className="h-3.5 w-3.5 shrink-0" />Profil LinkedIn
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
