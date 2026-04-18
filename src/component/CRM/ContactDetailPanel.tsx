import { Contact } from '@/types/crm';
import { getDepartmentColor } from '@/data/mockData';
import { getScoreColor } from '@/utils/scoring';
import { X, Mail, ExternalLink, Phone, Flame, TrendingUp } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { outreachSuggestions } from '@/data/mockData';

interface ContactDetailPanelProps {
  contact: Contact;
  onClose: () => void;
}

export function ContactDetailPanel({ contact, onClose }: ContactDetailPanelProps) {
  const scoreColor = getScoreColor(contact.score);
  const deptColor = getDepartmentColor(contact.department);
  const suggestion = outreachSuggestions.find(s => s.contactId === contact.id);

  return (
    <div className="w-96 bg-card border-l h-full overflow-y-auto animate-slide-in">
      <div className="p-4 border-b flex items-center justify-between">
        <h3 className="font-semibold text-foreground">Détails du contact</h3>
        <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="p-4 space-y-4">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className={`w-14 h-14 rounded-full bg-${deptColor}/20 flex items-center justify-center text-${deptColor} font-bold text-lg`}>
            {contact.firstName[0]}{contact.lastName[0]}
          </div>
          <div>
            <h2 className="font-bold text-foreground text-lg">{contact.firstName} {contact.lastName}</h2>
            <p className="text-sm text-muted-foreground">{contact.jobTitle}</p>
          </div>
        </div>

        {/* Score */}
        <div className="bg-secondary/50 rounded-lg p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-muted-foreground flex items-center gap-1"><TrendingUp className="h-3 w-3" />Score de pertinence</span>
            <span className={`text-2xl font-bold text-${scoreColor}`}>{contact.score}</span>
          </div>
          <div className="h-2 rounded-full bg-muted overflow-hidden">
            <div className={`h-full rounded-full bg-${scoreColor}`} style={{ width: `${contact.score}%` }} />
          </div>
        </div>

        {/* Info */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Département</span>
            <Badge variant="outline" className={`bg-${deptColor}/10 text-${deptColor} border-${deptColor}/20`}>{contact.department}</Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Séniorité</span>
            <span className="text-sm font-medium text-foreground">{contact.seniorityLevel}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Pertinence</span>
            <Badge variant={contact.relevance === 'High' ? 'default' : 'secondary'} className={contact.relevance === 'High' ? 'bg-accent text-accent-foreground' : ''}>{contact.relevance}</Badge>
          </div>
          {contact.isWarm && (
            <div className="flex items-center gap-2 bg-warm/10 rounded-lg p-2">
              <Flame className="h-4 w-4 text-warm" />
              <div>
                <p className="text-xs font-medium text-warm">Contact chaud</p>
                <p className="text-xs text-muted-foreground">{contact.warmConnection}</p>
              </div>
            </div>
          )}
        </div>

        {/* Contact */}
        <div className="space-y-2">
          <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Coordonnées</h4>
          <a href={`mailto:${contact.email}`} className="flex items-center gap-2 text-sm text-foreground hover:text-accent transition-colors">
            <Mail className="h-4 w-4" />{contact.email}
          </a>
          <a href={contact.linkedinUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-foreground hover:text-accent transition-colors">
            <ExternalLink className="h-4 w-4" />Profil LinkedIn
          </a>
        </div>

        {/* Outreach suggestion */}
        {suggestion && (
          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Message suggéré</h4>
            <div className="bg-secondary/50 rounded-lg p-3 space-y-2">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs">{suggestion.channel}</Badge>
                <span className="text-xs text-muted-foreground">Priorité #{suggestion.priority}</span>
              </div>
              <p className="text-xs font-medium text-foreground">{suggestion.subject}</p>
              <p className="text-xs text-muted-foreground whitespace-pre-line leading-relaxed">{suggestion.message}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}