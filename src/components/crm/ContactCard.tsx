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

function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  const hue = hashHue(name);
  const initials = name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  return (
    <div
      className="rounded-full flex items-center justify-center shrink-0 font-semibold"
      style={{ width: size, height: size, background: `oklch(0.6 0.2 ${hue} / 0.2)`, color: `oklch(0.75 0.2 ${hue})`, fontSize: size <= 28 ? 10 : 12 }}
    >
      {initials}
    </div>
  );
}

interface Props {
  contact: Contact;
  onClick: () => void;
  outreachSuggestion?: OutreachSuggestion | null;
}

export function ContactCard({ contact, onClick, outreachSuggestion }: Props) {
  const currentUser = useCurrentUser();
  const [showCompose, setShowCompose] = useState(false);
  const deptColor = DEPT_HEX[contact.department] ?? '#95A5A6';
  const scoreColor = contact.score >= 80 ? 'var(--c-green)' : contact.score >= 50 ? 'var(--c-amber)' : 'var(--c-red)';
  const fullName = `${contact.firstName} ${contact.lastName}`;

  return (
    <>
      <div
        className="rounded-[10px] p-4 cursor-pointer transition-all"
        style={{ background: 'var(--bg2)', border: '1px solid var(--brd)' }}
        onClick={onClick}
        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--brd-hover)'; }}
        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--brd)'; }}
      >
        <div className="flex items-start gap-3">
          <Avatar name={fullName} />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[13px] font-semibold" style={{ color: 'var(--tx)' }}>{fullName}</span>
              {contact.isWarm && (
                <span
                  className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded"
                  style={{ background: 'color-mix(in oklch, var(--c-amber) 15%, transparent)', color: 'var(--c-amber)' }}
                >
                  🔥 CHAUD
                </span>
              )}
            </div>
            <p className="text-[12px] mt-0.5 truncate" style={{ color: 'var(--tx2)' }}>{contact.jobTitle}</p>
            {contact.isWarm && contact.warmConnection && (
              <p className="text-[11px] font-mono mt-1 truncate" style={{ color: 'var(--c-amber)', opacity: 0.8 }}>
                via {contact.warmConnection}
              </p>
            )}
          </div>
          <div className="flex flex-col items-end gap-2 shrink-0">
            <span className="text-[16px] font-bold font-mono" style={{ color: scoreColor }}>{contact.score}</span>
            <span
              className="px-2 py-0.5 rounded text-[11px] font-mono font-medium"
              style={{ background: `${deptColor}20`, color: deptColor }}
            >
              {contact.department}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between mt-3 pt-3" style={{ borderTop: '1px solid var(--brd)' }}>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono" style={{ color: 'var(--tx3)' }}>{contact.seniorityLevel}</span>
            <span style={{ color: 'var(--tx3)', fontSize: 11 }}>·</span>
            <span
              className="text-[11px] font-mono"
              style={contact.relevance === 'High' ? { color: 'var(--c-green)' } : contact.relevance === 'Medium' ? { color: 'var(--c-amber)' } : { color: 'var(--tx3)' }}
            >
              {contact.relevance}
            </span>
          </div>
          <button
            onClick={e => { e.stopPropagation(); setShowCompose(true); }}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all"
            style={{ background: 'color-mix(in oklch, var(--brand) 10%, transparent)', color: 'var(--brand)', border: '1px solid color-mix(in oklch, var(--brand) 20%, transparent)' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'color-mix(in oklch, var(--brand) 20%, transparent)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'color-mix(in oklch, var(--brand) 10%, transparent)'; }}
          >
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m22 2-7 20-4-9-9-4 20-7z"/><path d="M22 2 11 13"/></svg>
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
