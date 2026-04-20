import { Contact } from '@/types/crm';
import { Flame } from 'lucide-react';

const DEPT_HEX: Record<string, string> = {
  HR: '#4A90D9', Legal: '#9B59B6', RSE: '#2ECC71',
  'C-Suite': '#E67E22', Management: '#F1C40F', Other: '#95A5A6',
};

function hashHue(name: string): number {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) & 0xffff;
  return h % 360;
}

function Avatar({ name }: { name: string }) {
  const hue = hashHue(name);
  const initials = name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  return (
    <div
      className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-[11px] font-semibold"
      style={{
        background: `oklch(0.6 0.2 ${hue} / 0.2)`,
        color:      `oklch(0.75 0.2 ${hue})`,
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

const tagVariants: Record<string, string> = {
  green: 'bg-c-green/10 text-c-green',
  amber: 'bg-c-amber/10 text-c-amber',
  red:   'bg-c-red/10 text-c-red',
  blue:  'bg-brand/10 text-brand',
  gray:  'bg-bg4 text-tx3',
};

function relevanceTag(rel: string) {
  if (rel === 'High')   return tagVariants.green;
  if (rel === 'Medium') return tagVariants.amber;
  return tagVariants.gray;
}

interface Props { contact: Contact; onClick: () => void; }

export function ContactCard({ contact, onClick }: Props) {
  const deptColor = DEPT_HEX[contact.department] ?? '#95A5A6';
  const fullName = `${contact.firstName} ${contact.lastName}`;

  return (
    <button
      onClick={onClick}
      className="w-full text-left p-4 rounded-[10px] transition-all group"
      style={{
        background: 'var(--bg2)',
        border: '1px solid var(--brd)',
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLElement).style.borderColor = 'var(--brd-hover)';
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLElement).style.borderColor = 'var(--brd)';
      }}
    >
      <div className="flex items-start gap-3">
        <Avatar name={fullName} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-[13px] font-medium truncate" style={{ color: 'var(--tx)' }}>
              {fullName}
            </span>
            {contact.isWarm && <Flame className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--c-amber)' }} />}
          </div>
          <p className="text-[12px] truncate mb-2" style={{ color: 'var(--tx2)' }}>{contact.jobTitle}</p>
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className="px-2 py-0.5 rounded text-[11px] font-medium font-mono"
              style={{ backgroundColor: `${deptColor}20`, color: deptColor }}
            >
              {contact.department}
            </span>
            <span className="text-[11px] font-mono" style={{ color: 'var(--tx3)' }}>{contact.seniorityLevel}</span>
            <span className={`px-2 py-0.5 rounded text-[11px] font-medium font-mono ${relevanceTag(contact.relevance)}`}>
              {contact.relevance}
            </span>
          </div>
        </div>
        <ScoreBar score={contact.score} />
      </div>
      {contact.isWarm && contact.warmConnection && (
        <p className="mt-2 text-[11px] font-mono pl-11" style={{ color: 'var(--c-amber)' }}>
          via {contact.warmConnection}
        </p>
      )}
    </button>
  );
}
