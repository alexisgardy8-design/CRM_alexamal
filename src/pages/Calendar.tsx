import { useState } from 'react';

const DAYS_SHORT = ['LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM', 'DIM'];
const MONTHS_FR  = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];

const EVENTS = [
  { day: 21, time: '10:00', label: 'AXA — Nathalie Fournier',     type: 'rdv',    color: '#4A90D9' },
  { day: 21, time: '14:00', label: 'Relance BNP Paribas',         type: 'relance', color: '#E67E22' },
  { day: 22, time: '09:30', label: 'Demo — Total Energies',        type: 'rdv',    color: '#4A90D9' },
  { day: 23, time: '11:00', label: 'Call Allianz',                 type: 'rdv',    color: '#2ECC71' },
  { day: 24, time: '15:00', label: 'Relance Société Générale',     type: 'relance', color: '#E67E22' },
  { day: 28, time: '10:00', label: 'Négociation — EDF',            type: 'rdv',    color: '#9B59B6' },
];

interface CalendarDayProps {
  day: number;
  isSelected: boolean;
  isToday: boolean;
  hasEvent: boolean;
  onClick: () => void;
}

function CalendarDay({ day, isSelected, isToday, hasEvent, onClick }: CalendarDayProps) {
  return (
    <button
      onClick={onClick}
      className="h-8 w-8 rounded-xl flex flex-col items-center justify-center transition-all duration-150 mx-auto gap-[2px]"
      style={{
        fontSize: 13,
        fontWeight: isToday ? 600 : 400,
        background: isSelected
          ? 'var(--brand)'
          : isToday
          ? 'color-mix(in srgb, var(--brand) 12%, transparent)'
          : 'transparent',
        border: isToday && !isSelected
          ? '1px solid color-mix(in srgb, var(--brand) 35%, transparent)'
          : '1px solid transparent',
        color: isSelected ? '#fff' : isToday ? 'var(--brand)' : 'var(--tx2)',
        cursor: 'pointer',
      }}
      onMouseEnter={e => {
        if (!isSelected) (e.currentTarget as HTMLElement).style.background = 'var(--bg3)';
      }}
      onMouseLeave={e => {
        if (!isSelected) (e.currentTarget as HTMLElement).style.background =
          isToday ? 'color-mix(in srgb, var(--brand) 12%, transparent)' : 'transparent';
      }}
    >
      {day}
      {hasEvent && (
        <div
          className="w-1 h-1 rounded-full"
          style={{ background: isSelected ? 'rgba(255,255,255,0.7)' : 'var(--brand)' }}
        />
      )}
    </button>
  );
}

export default function Calendar() {
  const [selectedDay, setSelectedDay] = useState(24);
  const year = 2026, month = 3; // Avril 2026
  const firstDay    = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const offset      = (firstDay + 6) % 7; // Monday-first
  const dayEvents   = EVENTS.filter(e => e.day === selectedDay);
  const todayEvents = EVENTS.filter(e => e.day === 24);

  return (
    <div className="space-y-4 max-w-7xl mx-auto">

      {/* Bento card */}
      <div
        className="group relative rounded-2xl overflow-hidden"
        style={{ border: '1px solid var(--brd)', background: 'var(--bg2)' }}
      >
        {/* Hover gradient overlay */}
        <div
          className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          style={{ background: 'linear-gradient(to top left, color-mix(in srgb, var(--brand) 10%, transparent) 0%, transparent 60%)' }}
        />

        {/* Animated arrow */}
        <div
          className="absolute bottom-5 right-5 w-9 h-9 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500 rotate-6 group-hover:rotate-0 pointer-events-none"
          style={{ background: 'var(--brand)' }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M7 17L17 7" /><path d="M17 7H7" /><path d="M17 7v10" />
          </svg>
        </div>

        {/* Card content */}
        <div className="flex flex-col md:flex-row gap-6 p-6 md:p-8">

          {/* Left: info + actions */}
          <div className="flex-1 flex flex-col justify-between min-w-0">
            <div>
              <h2
                className="text-[26px] font-semibold leading-tight mb-1"
                style={{ color: 'var(--tx)', letterSpacing: '-0.5px' }}
              >
                Calendrier
              </h2>
              <p className="text-[13px]" style={{ color: 'var(--tx3)' }}>
                {MONTHS_FR[month]} {year} · Rendez-vous et séquences de relance
              </p>

              {/* Stats */}
              <div className="flex items-center gap-5 mt-6">
                <div>
                  <p className="text-[24px] font-mono font-semibold leading-none" style={{ color: 'var(--brand)' }}>
                    {todayEvents.length}
                  </p>
                  <p className="text-[10px] font-mono uppercase tracking-[0.7px] mt-1" style={{ color: 'var(--tx3)' }}>
                    Aujourd'hui
                  </p>
                </div>
                <div style={{ width: 1, height: 34, background: 'var(--brd)' }} />
                <div>
                  <p className="text-[24px] font-mono font-semibold leading-none" style={{ color: 'var(--tx)' }}>
                    {EVENTS.length}
                  </p>
                  <p className="text-[10px] font-mono uppercase tracking-[0.7px] mt-1" style={{ color: 'var(--tx3)' }}>
                    Ce mois
                  </p>
                </div>
                <div style={{ width: 1, height: 34, background: 'var(--brd)' }} />
                <div>
                  <p className="text-[24px] font-mono font-semibold leading-none" style={{ color: 'var(--tx)' }}>
                    {EVENTS.filter(e => e.type === 'rdv').length}
                  </p>
                  <p className="text-[10px] font-mono uppercase tracking-[0.7px] mt-1" style={{ color: 'var(--tx3)' }}>
                    RDV
                  </p>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-2.5 mt-8">
              <div className="flex gap-2 flex-wrap">
                {['Google Calendar', 'Outlook'].map(c => (
                  <button
                    key={c}
                    className="px-3 py-1.5 rounded-lg text-[12px] font-medium transition-all flex items-center gap-1.5"
                    style={{ background: 'var(--bg3)', color: 'var(--tx2)', border: '1px solid var(--brd)', cursor: 'pointer' }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--bg4)'; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'var(--bg3)'; }}
                  >
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M7 17L17 7M17 7H7M17 7v10"/></svg>
                    {c}
                  </button>
                ))}
              </div>
              <button
                className="px-4 py-2 rounded-lg text-[13px] font-semibold transition-all self-start"
                style={{ background: 'var(--brand)', color: '#fff', border: 'none', cursor: 'pointer' }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.opacity = '0.85'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.opacity = '1'; }}
              >
                + Ajouter un événement
              </button>
            </div>
          </div>

          {/* Right: Calendar widget (double-border) */}
          <div
            className="shrink-0 transition-all duration-500 group-hover:-translate-y-1"
            style={{
              border: '1px solid var(--brd-hover)',
              borderRadius: 24,
              padding: 8,
            }}
          >
            <div
              style={{
                borderRadius: 16,
                border: '2px solid var(--brd)',
                padding: 16,
                background: 'var(--bg)',
                boxShadow: 'inset 0px 2px 1.5px 0px rgba(0,0,0,0.05)',
                width: 288,
              }}
            >
              {/* Month header */}
              <div className="flex items-center justify-between mb-4">
                <p className="text-[13px] font-semibold" style={{ color: 'var(--tx)', letterSpacing: '-0.2px' }}>
                  {MONTHS_FR[month]} {year}
                </p>
                <div className="flex gap-1">
                  {['‹', '›'].map(ch => (
                    <button
                      key={ch}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-[14px] transition-all"
                      style={{ background: 'var(--bg3)', color: 'var(--tx2)', border: 'none', cursor: 'pointer' }}
                      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--bg4)'; }}
                      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'var(--bg3)'; }}
                    >
                      {ch}
                    </button>
                  ))}
                </div>
              </div>

              {/* Day-of-week headers */}
              <div className="grid grid-cols-7 gap-1 mb-1">
                {DAYS_SHORT.map(d => (
                  <div
                    key={d}
                    className="h-8 w-8 mx-auto flex items-center justify-center text-[10px] font-mono uppercase tracking-[0.4px]"
                    style={{ color: 'var(--tx3)' }}
                  >
                    {d}
                  </div>
                ))}
              </div>

              {/* Days grid */}
              <div className="grid grid-cols-7 gap-1">
                {Array(offset).fill(null).map((_, i) => (
                  <div key={`e${i}`} className="h-8 w-8" />
                ))}
                {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => (
                  <CalendarDay
                    key={day}
                    day={day}
                    isSelected={day === selectedDay}
                    isToday={day === 24}
                    hasEvent={EVENTS.some(e => e.day === day)}
                    onClick={() => setSelectedDay(day)}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Day agenda */}
      <div className="rounded-[10px] p-5" style={{ background: 'var(--bg2)', border: '1px solid var(--brd)' }}>
        <p className="text-[13px] font-semibold mb-3" style={{ color: 'var(--tx)', letterSpacing: '-0.2px' }}>
          {selectedDay} {MONTHS_FR[month]}
          <span className="font-mono font-normal ml-2" style={{ color: 'var(--tx3)' }}>
            · {dayEvents.length} événement{dayEvents.length !== 1 ? 's' : ''}
          </span>
        </p>

        {dayEvents.length === 0 ? (
          <p className="text-[13px] py-2" style={{ color: 'var(--tx3)' }}>Aucun événement pour ce jour.</p>
        ) : (
          <div className="flex flex-col gap-2">
            {dayEvents.map((e, i) => (
              <div
                key={i}
                className="rounded-[8px] px-4 py-3 flex items-center gap-3"
                style={{ background: 'var(--bg3)', border: '1px solid var(--brd)' }}
              >
                <div className="w-2 h-2 rounded-full shrink-0" style={{ background: e.color }} />
                <span className="text-[12px] font-mono font-semibold shrink-0" style={{ color: e.color }}>{e.time}</span>
                <span className="text-[13px] font-medium flex-1" style={{ color: 'var(--tx)' }}>{e.label}</span>
                <span
                  className="text-[10px] font-mono px-2 py-0.5 rounded shrink-0"
                  style={{ background: 'var(--bg4)', color: 'var(--tx3)' }}
                >
                  {e.type === 'relance' ? 'Relance' : 'RDV'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
