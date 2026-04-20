import { useState } from 'react';
import { Contact, OutreachSuggestion } from '@/types/crm';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { EmailComposeModal } from './EmailComposeModal';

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
  outreachSuggestion?: OutreachSuggestion | null;
}

export function ContactDetailPanel({ contact, onClose, outreachSuggestion }: Props) {
  const currentUser = useCurrentUser();
  const [showCompose, setShowCompose] = useState(false);
  const hue = hashHue(`${contact.firstName} ${contact.lastName}`);
  const deptColor = DEPT_HEX[contact.department] ?? '#95A5A6';
  const scoreColor = contact.score >= 80 ? 'var(--c-green)' : contact.score >= 50 ? 'var(--c-amber)' : 'var(--c-red)';
  const initials = `${contact.firstName[0] ?? ''}${contact.lastName[0] ?? ''}`.toUpperCase();

  return (
    <>
      <div
        className="w-72 shrink-0 flex flex-col h-full overflow-y-auto"
        style={{ background: 'var(--bg2)', borderLeft: '1px solid var(--brd)' }}
      >
        <div className="px-5 py-4 flex items-center justify-between" style={{ borderBottom: '1px solid var(--brd)' }}>
          <p className="text-[12px] font-mono uppercase tracking-[0.6px]" style={{ color: 'var(--tx3)' }}>Détails contact</p>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg transition-all"
            style={{ color: 'var(--tx3)' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--bg3)'; (e.currentTarget as HTMLElement).style.color = 'var(--tx)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = ''; (e.currentTarget as HTMLElement).style.color = 'var(--tx3)'; }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
        </div>

        <div className="px-5 py-4 space-y-4">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 text-[14px] font-semibold"
              style={{ background: `oklch(0.6 0.2 ${hue} / 0.2)`, color: `oklch(0.75 0.2 ${hue})` }}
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

          <div className="p-3 rounded-[10px]" style={{ background: 'var(--bg3)' }}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-mono uppercase tracking-[0.6px]" style={{ color: 'var(--tx3)' }}>Score</span>
              <span className="text-[20px] font-bold font-mono" style={{ color: scoreColor }}>{contact.score}</span>
            </div>
            <div className="h-1 rounded-full overflow-hidden" style={{ background: 'var(--bg4)' }}>
              <div className="h-full rounded-full" style={{ width: `${contact.score}%`, background: scoreColor }} />
            </div>
          </div>

          <div className="space-y-2">
            {([
              { label: 'Département', value: (
                <span className="px-2 py-0.5 rounded text-[11px] font-mono font-medium" style={{ background: `${deptColor}20`, color: deptColor }}>{contact.department}</span>
              )},
              { label: 'Séniorité', value: <span className="text-[12px] font-mono" style={{ color: 'var(--tx)' }}>{contact.seniorityLevel}</span> },
              { label: 'Pertinence', value: (
                <span
                  className="px-2 py-0.5 rounded text-[11px] font-mono"
                  style={contact.relevance === 'High'
                    ? { background: 'color-mix(in oklch, var(--c-green) 12%, transparent)', color: 'var(--c-green)' }
                    : contact.relevance === 'Medium'
                    ? { background: 'color-mix(in oklch, var(--c-amber) 12%, transparent)', color: 'var(--c-amber)' }
                    : { background: 'var(--bg4)', color: 'var(--tx3)' }}
                >{contact.relevance}</span>
              )},
            ] as const).map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between">
                <span className="text-[12px]" style={{ color: 'var(--tx3)' }}>{label}</span>
                {value}
              </div>
            ))}
          </div>

          {contact.isWarm && (
            <div
              className="p-3 rounded-lg"
              style={{ background: 'color-mix(in oklch, var(--c-amber) 8%, transparent)', border: '1px solid color-mix(in oklch, var(--c-amber) 20%, transparent)' }}
            >
              <p className="text-[12px] font-semibold mb-0.5" style={{ color: 'var(--c-amber)' }}>🔥 Contact chaud</p>
              <p className="text-[11px] font-mono" style={{ color: 'var(--tx3)' }}>{contact.warmConnection}</p>
            </div>
          )}

          <div className="space-y-1.5">
            <p className="text-[11px] font-mono uppercase tracking-[0.6px]" style={{ color: 'var(--tx3)' }}>Coordonnées</p>
            <button
              onClick={() => setShowCompose(true)}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-[12px] font-mono text-left transition-all"
              style={{ background: 'var(--bg3)', border: '1px solid var(--brd)', color: 'var(--tx2)' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--brand)'; (e.currentTarget as HTMLElement).style.color = 'var(--brand)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--brd)'; (e.currentTarget as HTMLElement).style.color = 'var(--tx2)'; }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
              <span className="truncate">{contact.email}</span>
            </button>
            {contact.linkedinUrl && (
              <a
                href={contact.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-[12px] transition-all"
                style={{ background: 'var(--bg3)', border: '1px solid var(--brd)', color: 'var(--tx2)' }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = '#0A66C2'; (e.currentTarget as HTMLElement).style.color = '#0A66C2'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--brd)'; (e.currentTarget as HTMLElement).style.color = 'var(--tx2)'; }}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452z"/></svg>
                Profil LinkedIn
              </a>
            )}
          </div>

          <button
            onClick={() => setShowCompose(true)}
            className="w-full py-2.5 rounded-lg text-[13px] font-semibold transition-all"
            style={{ background: 'var(--brand)', color: 'white' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.opacity = '0.85'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.opacity = '1'; }}
          >
            Contacter
          </button>
        </div>
      </div>

      {showCompose && (
        <EmailComposeModal
          currentUser={currentUser}
          target={contact}
          connType="works_with"
          outreachSuggestion={outreachSuggestion}
          onClose={() => setShowCompose(false)}
        />
      )}
    </>
  );
}
