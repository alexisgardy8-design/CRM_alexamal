import { Contact } from '@/types/crm';
import { Flame, ExternalLink } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const DEPT_HEX: Record<string, string> = {
  HR: '#4A90D9', Legal: '#9B59B6', RSE: '#2ECC71',
  'C-Suite': '#E67E22', Management: '#F1C40F', Other: '#95A5A6',
};

function ScoreRing({ score }: { score: number }) {
  const r = 16;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const color = score >= 80 ? '#34d399' : score >= 50 ? '#f59e0b' : '#f43f5e';
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" style={{ transform: 'rotate(-90deg)' }} className="shrink-0">
      <circle cx="20" cy="20" r={r} fill="none" stroke="hsl(217 33% 17%)" strokeWidth="3.5" />
      <circle cx="20" cy="20" r={r} fill="none" stroke={color} strokeWidth="3.5"
        strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
        style={{ transition: 'stroke-dashoffset 0.6s ease-out' }} />
      <text x="20" y="20" textAnchor="middle" dominantBaseline="central"
        fill="hsl(210 40% 96%)" fontSize="9" fontWeight="700"
        style={{ transform: 'rotate(90deg)', transformOrigin: '20px 20px' }}>
        {score}
      </text>
    </svg>
  );
}

interface Props { contact: Contact; onClick: () => void; }

export function ContactCard({ contact, onClick }: Props) {
  const deptColor = DEPT_HEX[contact.department] ?? '#95A5A6';
  return (
    <button
      onClick={onClick}
      className="w-full text-left p-4 rounded-xl border border-border/50 bg-card hover:border-primary/30 hover:shadow-card-hover transition-all duration-200 group"
    >
      <div className="flex items-start gap-3">
        <ScoreRing score={contact.score} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-sm font-semibold text-foreground truncate">
              {contact.firstName} {contact.lastName}
            </span>
            {contact.isWarm && <Flame className="h-3.5 w-3.5 text-amber-400 shrink-0 animate-pulse" />}
          </div>
          <p className="text-xs text-muted-foreground truncate mb-2">{contact.jobTitle}</p>
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
              style={{ backgroundColor: `${deptColor}20`, color: deptColor }}
            >
              {contact.department}
            </span>
            <span className="text-xs text-muted-foreground/60">{contact.seniorityLevel}</span>
            <Badge variant="outline"
              className={`text-xs py-0 border-border/50 ${
                contact.relevance === 'High' ? 'text-emerald-400 border-emerald-500/30' :
                contact.relevance === 'Medium' ? 'text-amber-400 border-amber-500/30' :
                'text-muted-foreground'
              }`}>
              {contact.relevance}
            </Badge>
          </div>
        </div>
        <ExternalLink className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-60 transition-opacity shrink-0 mt-1" />
      </div>
      {contact.isWarm && contact.warmConnection && (
        <p className="mt-2 text-xs text-amber-400/70 pl-12">via {contact.warmConnection}</p>
      )}
    </button>
  );
}
