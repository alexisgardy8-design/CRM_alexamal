import { Contact } from '@/types/crm';
import { getDepartmentColor } from '@/data/mockData';
import { getScoreColor } from '@/utils/scoring';
import { Badge } from '@/components/ui/badge';
import { ExternalLink, Mail, Phone, Flame } from 'lucide-react';

interface ContactCardProps {
  contact: Contact;
  onClick?: () => void;
  compact?: boolean;
}

export function ContactCard({ contact, onClick, compact }: ContactCardProps) {
  const scoreColor = getScoreColor(contact.score);
  const deptColor = getDepartmentColor(contact.department);

  return (
    <div
      onClick={onClick}
      className={`group bg-card rounded-lg border shadow-card hover:shadow-elevated transition-all cursor-pointer animate-fade-in ${compact ? 'p-3' : 'p-4'}`}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-full bg-${deptColor}/20 flex items-center justify-center text-${deptColor} font-semibold text-sm shrink-0`}>
            {contact.firstName[0]}{contact.lastName[0]}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-sm text-foreground">{contact.firstName} {contact.lastName}</h3>
              {contact.isWarm && (
                <span className="flex items-center gap-1 text-xs bg-warm/10 text-warm px-1.5 py-0.5 rounded-full">
                  <Flame className="h-3 w-3" />Warm
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground">{contact.jobTitle}</p>
            {!compact && contact.isWarm && contact.warmConnection && (
              <p className="text-xs text-warm mt-0.5">via {contact.warmConnection}</p>
            )}
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
          <div className={`text-lg font-bold text-${scoreColor}`}>{contact.score}</div>
          <Badge variant="outline" className={`text-xs bg-${deptColor}/10 text-${deptColor} border-${deptColor}/20`}>
            {contact.department}
          </Badge>
        </div>
      </div>

      {!compact && (
        <div className="flex items-center gap-3 mt-3 pt-3 border-t">
          <a href={`mailto:${contact.email}`} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors" onClick={e => e.stopPropagation()}>
            <Mail className="h-3 w-3" />{contact.email}
          </a>
          <a href={contact.linkedinUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors" onClick={e => e.stopPropagation()}>
            <ExternalLink className="h-3 w-3" />LinkedIn
          </a>
        </div>
      )}

      {/* Score bar */}
      <div className="mt-2 h-1 rounded-full bg-muted overflow-hidden">
        <div className={`h-full rounded-full bg-${scoreColor} transition-all`} style={{ width: `${contact.score}%` }} />
      </div>
    </div>
  );
}