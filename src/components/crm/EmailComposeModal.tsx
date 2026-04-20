import { useState } from 'react';
import { Contact, OutreachSuggestion, UserProfile } from '@/types/crm';

interface Props {
  currentUser: UserProfile;
  target: Contact;
  connType: 'reports_to' | 'works_with' | 'committee';
  outreachSuggestion?: OutreachSuggestion | null;
  onClose: () => void;
}

const TYPE_LABEL: Record<string, string> = {
  reports_to: 'hiérarchique',
  committee:  'comité',
  works_with: 'collaboration',
};

function hashHue(name: string): number {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) & 0xffff;
  return h % 360;
}

function MiniAvatar({ name }: { name: string }) {
  const hue = hashHue(name);
  const initials = name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  return (
    <div
      className="w-[22px] h-[22px] rounded-full flex items-center justify-center shrink-0 font-semibold"
      style={{ background: `oklch(0.6 0.2 ${hue} / 0.2)`, color: `oklch(0.75 0.2 ${hue})`, fontSize: 9 }}
    >
      {initials}
    </div>
  );
}

export function EmailComposeModal({ currentUser, target, connType, outreachSuggestion, onClose }: Props) {
  const [tab, setTab] = useState<'email' | 'linkedin'>('email');
  const [copied, setCopied] = useState(false);

  const sourceName = `${currentUser.firstName} ${currentUser.lastName}`;
  const targetName = `${target.firstName} ${target.lastName}`;
  const typeLabel = TYPE_LABEL[connType] ?? 'connexion';

  const defaultSubject = outreachSuggestion?.subject ?? `${currentUser.company} × ${targetName}`;
  const defaultBody = outreachSuggestion?.message ??
    `Bonjour ${target.firstName},\n\nJ'ai pu observer votre rôle de ${target.jobTitle} via notre réseau commun.\n\nJe serais ravi d'échanger quelques minutes sur la façon dont ${currentUser.company} peut vous apporter de la valeur.\n\nCordialement,\n${sourceName}`;

  const [subject, setSubject] = useState(defaultSubject);
  const [body, setBody] = useState(defaultBody);

  const mailtoHref = `mailto:${target.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(body).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.7)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="w-[560px] max-h-[85vh] flex flex-col rounded-[12px] overflow-hidden animate-fade-in"
        style={{ background: 'var(--bg2)', border: '1px solid var(--brd)' }}
      >
        {/* Header */}
        <div className="px-5 py-4 flex items-start justify-between" style={{ borderBottom: '1px solid var(--brd)' }}>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[11px] font-mono uppercase tracking-[0.8px]" style={{ color: 'var(--tx3)' }}>
                Connexion {typeLabel}
              </span>
              {target.isWarm && (
                <span
                  className="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold"
                  style={{ background: 'color-mix(in oklch, var(--c-amber) 15%, transparent)', color: 'var(--c-amber)' }}
                >
                  CHAUD
                </span>
              )}
            </div>
            <p className="text-[14px] font-semibold" style={{ color: 'var(--tx)', letterSpacing: '-0.3px' }}>
              Contacter {targetName}
            </p>
            <p className="text-[12px] mt-0.5" style={{ color: 'var(--tx2)' }}>{target.jobTitle}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg ml-4 flex-shrink-0 transition-all"
            style={{ color: 'var(--tx3)' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--bg3)'; (e.currentTarget as HTMLElement).style.color = 'var(--tx)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = ''; (e.currentTarget as HTMLElement).style.color = 'var(--tx3)'; }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
        </div>

        {/* Connection path */}
        <div className="px-5 py-3 flex items-center gap-2" style={{ background: 'var(--bg3)', borderBottom: '1px solid var(--brd)' }}>
          <MiniAvatar name={sourceName} />
          <span className="text-[12px] font-medium" style={{ color: 'var(--tx2)' }}>{sourceName}</span>
          <div className="flex items-center gap-1 mx-1">
            <div style={{ width: 20, height: 1, background: 'var(--brd-hover)' }} />
            <span className="text-[10px] font-mono uppercase" style={{ color: 'var(--tx3)' }}>{typeLabel}</span>
            <div style={{ width: 20, height: 1, background: 'var(--brd-hover)' }} />
          </div>
          <MiniAvatar name={targetName} />
          <span className="text-[12px] font-medium" style={{ color: 'var(--tx)' }}>{targetName}</span>
          {target.warmConnection && (
            <span className="ml-auto text-[11px] font-mono truncate max-w-[180px]" style={{ color: 'var(--c-amber)' }}>
              🔥 {target.warmConnection}
            </span>
          )}
        </div>

        {/* Tabs */}
        <div className="px-5 pt-4 flex gap-1">
          {(['email', 'linkedin'] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className="px-3 py-1.5 rounded-lg text-[12px] font-medium transition-all"
              style={tab === t ? {
                background: 'color-mix(in oklch, var(--brand) 15%, transparent)',
                color: 'var(--brand)',
                border: '1px solid color-mix(in oklch, var(--brand) 30%, transparent)',
              } : {
                background: 'transparent', color: 'var(--tx2)', border: '1px solid var(--brd)',
              }}
            >
              {t === 'email' ? '✉ Email' : 'in LinkedIn'}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="px-5 py-4 space-y-3 overflow-y-auto flex-1">
          {tab === 'email' ? (
            <>
              <div>
                <label className="text-[11px] font-mono uppercase tracking-[0.6px] block mb-1.5" style={{ color: 'var(--tx3)' }}>À</label>
                <div className="px-3 py-2 rounded-lg text-[13px] font-mono" style={{ background: 'var(--bg3)', border: '1px solid var(--brd)', color: 'var(--tx2)' }}>
                  {target.email}
                </div>
              </div>
              <div>
                <label className="text-[11px] font-mono uppercase tracking-[0.6px] block mb-1.5" style={{ color: 'var(--tx3)' }}>Objet</label>
                <input
                  value={subject}
                  onChange={e => setSubject(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-[13px] outline-none transition-all"
                  style={{ background: 'var(--bg3)', border: '1px solid var(--brd)', color: 'var(--tx)' }}
                  onFocus={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--brd-hover)'; }}
                  onBlur={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--brd)'; }}
                />
              </div>
              <div>
                <label className="text-[11px] font-mono uppercase tracking-[0.6px] block mb-1.5" style={{ color: 'var(--tx3)' }}>Message</label>
                <textarea
                  value={body}
                  onChange={e => setBody(e.target.value)}
                  rows={8}
                  className="w-full px-3 py-2 rounded-lg text-[13px] outline-none transition-all resize-none font-mono"
                  style={{ background: 'var(--bg3)', border: '1px solid var(--brd)', color: 'var(--tx)', lineHeight: 1.6 }}
                  onFocus={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--brd-hover)'; }}
                  onBlur={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--brd)'; }}
                />
              </div>
            </>
          ) : (
            <div className="space-y-3">
              {target.linkedinUrl ? (
                <>
                  <div className="p-4 rounded-[10px]" style={{ background: 'var(--bg3)', border: '1px solid var(--brd)' }}>
                    <p className="text-[12px] font-mono mb-2" style={{ color: 'var(--tx3)' }}>Message LinkedIn suggéré :</p>
                    <p className="text-[13px] leading-relaxed" style={{ color: 'var(--tx)', whiteSpace: 'pre-wrap' }}>
                      {`Bonjour ${target.firstName},\n\nJ'ai remarqué votre parcours en ${target.jobTitle}. Chez ${currentUser.company}, nous accompagnons les professionnels de la gestion de patrimoine — je serais ravi d'échanger 15 minutes sur des sujets qui vous concernent directement.\n\nBien à vous`}
                    </p>
                  </div>
                  <a
                    href={target.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg text-[13px] font-medium transition-all"
                    style={{ background: '#0A66C2', color: 'white' }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.opacity = '0.85'; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.opacity = '1'; }}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                    Ouvrir profil LinkedIn
                  </a>
                </>
              ) : (
                <div className="py-8 text-center">
                  <p className="text-[13px]" style={{ color: 'var(--tx3)' }}>Aucun profil LinkedIn renseigné pour ce contact.</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        {tab === 'email' && (
          <div className="px-5 py-4 flex items-center justify-between" style={{ borderTop: '1px solid var(--brd)' }}>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[13px] font-medium transition-all"
              style={{ border: '1px solid var(--brd)', color: copied ? 'var(--c-green)' : 'var(--tx2)', background: 'transparent' }}
              onMouseEnter={e => { if (!copied) { (e.currentTarget as HTMLElement).style.background = 'var(--bg3)'; }}}
              onMouseLeave={e => { if (!copied) { (e.currentTarget as HTMLElement).style.background = ''; }}}
            >
              {copied ? '✓ Copié' : 'Copier le message'}
            </button>
            <a
              href={mailtoHref}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-[13px] font-semibold transition-all"
              style={{ background: 'var(--brand)', color: 'white' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.opacity = '0.85'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.opacity = '1'; }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m22 2-7 20-4-9-9-4 20-7z"/><path d="M22 2 11 13"/></svg>
              Ouvrir dans le client email
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
