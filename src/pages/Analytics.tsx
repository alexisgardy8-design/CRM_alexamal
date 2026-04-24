import { useState } from 'react';
import type { CSSProperties } from 'react';

const PRODUCTS = ['Tous', 'Assurance Vie', 'Prévoyance', 'Épargne', 'Retraite', 'Immobilier'];

const PRODUCT_DATA: Record<string, { margin: number[]; deals: number[]; avgDeal: number; bigAccountRatio: number }> = {
  'Tous':          { margin: [32,31,34,36,33,35], deals: [45,52,48,61,55,63], avgDeal: 5840,  bigAccountRatio: 62 },
  'Assurance Vie': { margin: [38,37,40,42,39,41], deals: [12,15,11,18,14,16], avgDeal: 9200,  bigAccountRatio: 71 },
  'Prévoyance':    { margin: [28,29,31,30,32,33], deals: [18,20,19,24,22,25], avgDeal: 4100,  bigAccountRatio: 48 },
  'Épargne':       { margin: [22,24,23,26,25,28], deals: [9,10,12,13,12,14],  avgDeal: 6750,  bigAccountRatio: 55 },
  'Retraite':      { margin: [41,40,43,44,42,45], deals: [4,5,4,5,5,6],       avgDeal: 14200, bigAccountRatio: 83 },
  'Immobilier':    { margin: [18,20,19,22,21,24], deals: [2,2,2,1,2,2],       avgDeal: 22500, bigAccountRatio: 90 },
};

const REGIONS = [
  { label: 'Île-de-France',  pct: 35, color: '#4A90D9' },
  { label: 'Rhône-Alpes',    pct: 17, color: '#9B59B6' },
  { label: 'Nouvelle-Aquit', pct: 14, color: '#2ECC71' },
  { label: 'PACA',           pct: 12, color: '#E67E22' },
  { label: 'Autres',         pct: 22, color: '#4A5670' },
];

const MONTHS = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun'];

const CARD: CSSProperties = {
  background: 'var(--bg2)',
  border: '1px solid var(--brd)',
  borderRadius: 10,
  padding: '20px 22px',
};

function LineAreaChart({ data, color, yLabel = '%' }: { data: number[]; color: string; yLabel?: string }) {
  const max = Math.max(...data) + 3;
  const min = Math.max(0, Math.min(...data) - 3);
  const range = max - min || 1;
  const W = 320, H = 100, padX = 16, padY = 12;
  const toX = (i: number) => padX + (i / (data.length - 1)) * (W - padX * 2);
  const toY = (v: number) => H - padY - ((v - min) / range) * (H - padY * 2);
  const path = data.map((v, i) => `${i === 0 ? 'M' : 'L'}${toX(i)},${toY(v)}`).join(' ');
  const area = `${path} L${toX(data.length - 1)},${H} L${toX(0)},${H} Z`;
  const gradId = `ag-${color.replace(/[^a-z0-9]/gi, '')}`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H}>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.2" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75, 1].map(t => (
        <line key={t}
          x1={padX} x2={W - padX}
          y1={H - padY - t * (H - padY * 2)}
          y2={H - padY - t * (H - padY * 2)}
          stroke="rgba(0,0,0,0.06)" strokeWidth="1"
        />
      ))}
      <path d={area} fill={`url(#${gradId})`} />
      <path d={path} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {data.map((v, i) => (
        <g key={i}>
          <circle cx={toX(i)} cy={toY(v)} r="4" fill="var(--bg2)" stroke={color} strokeWidth="2" />
          <text x={toX(i)} y={toY(v) - 8} textAnchor="middle" fontSize="9" fill={color}>
            {v}{yLabel}
          </text>
        </g>
      ))}
    </svg>
  );
}

function DonutChart({ data }: { data: { label: string; pct: number; color: string }[] }) {
  const total = data.reduce((a, b) => a + b.pct, 0);
  let cumulative = 0;
  const r = 55, cx = 70, cy = 70;
  const circumference = 2 * Math.PI * r;

  return (
    <svg viewBox="0 0 140 140" width={140} height={140} style={{ flexShrink: 0 }}>
      {data.map((d, i) => {
        const pct = d.pct / total;
        const offset = circumference * (1 - pct);
        const rotation = (cumulative / total) * 360 - 90;
        cumulative += d.pct;
        return (
          <circle key={i} cx={cx} cy={cy} r={r}
            fill="none" stroke={d.color} strokeWidth="22"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            transform={`rotate(${rotation} ${cx} ${cy})`}
          />
        );
      })}
      <circle cx={cx} cy={cy} r={r - 12} fill="var(--bg2)" />
    </svg>
  );
}

export default function Analytics() {
  const [product, setProduct] = useState('Tous');
  const data = PRODUCT_DATA[product];
  const avgMargin = Math.round(data.margin.reduce((a, b) => a + b, 0) / data.margin.length);
  const avgDeals  = Math.round(data.deals.reduce((a, b) => a + b, 0) / data.deals.length);

  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      <div>
        <h2 className="text-[15px] font-semibold" style={{ color: 'var(--tx)', letterSpacing: '-0.3px' }}>
          Analytiques
        </h2>
        <p className="text-[12px] font-mono mt-0.5" style={{ color: 'var(--tx3)' }}>
          Analyse détaillée des performances commerciales
        </p>
      </div>

      {/* Product filter */}
      <div className="flex gap-2 flex-wrap">
        {PRODUCTS.map(p => (
          <button
            key={p}
            onClick={() => setProduct(p)}
            className="px-3 py-1 rounded-[20px] text-[12px] font-medium transition-all"
            style={product === p ? {
              background: 'color-mix(in oklch, var(--brand) 15%, transparent)',
              color: 'var(--brand)',
              border: '1px solid color-mix(in oklch, var(--brand) 30%, transparent)',
            } : {
              background: 'var(--bg3)', color: 'var(--tx2)', border: '1px solid var(--brd)',
            }}
          >
            {p}
          </button>
        ))}
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { l: 'Marge moy.',           v: `${avgMargin}%`,                         c: '#9B59B6' },
          { l: 'Deals / mois',         v: `${avgDeals}`,                            c: '#4A90D9' },
          { l: '€ / deal',             v: `${data.avgDeal.toLocaleString('fr')} €`, c: '#2ECC71' },
          { l: 'Dépend. gros comptes', v: `${data.bigAccountRatio}%`,               c: data.bigAccountRatio > 70 ? '#EF4444' : '#E67E22' },
        ].map(k => (
          <div key={k.l} style={{ ...CARD, padding: '14px 16px' }}>
            <p className="text-[22px] font-semibold font-mono leading-none" style={{ color: k.c }}>{k.v}</p>
            <p className="text-[11px] font-mono uppercase tracking-[0.6px] mt-1.5" style={{ color: 'var(--tx3)' }}>{k.l}</p>
          </div>
        ))}
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-2 gap-4">
        <div style={CARD}>
          <p className="text-[13px] font-semibold" style={{ color: 'var(--tx)' }}>Évolution de la marge</p>
          <p className="text-[11px] font-mono mt-0.5 mb-4" style={{ color: 'var(--tx3)' }}>En % sur 6 mois · {product}</p>
          <LineAreaChart data={data.margin} color="#9B59B6" yLabel="%" />
          <div className="flex justify-between mt-2">
            {MONTHS.map(m => <span key={m} className="text-[10px] font-mono" style={{ color: 'var(--tx3)' }}>{m}</span>)}
          </div>
        </div>
        <div style={CARD}>
          <p className="text-[13px] font-semibold" style={{ color: 'var(--tx)' }}>Volume de deals</p>
          <p className="text-[11px] font-mono mt-0.5 mb-4" style={{ color: 'var(--tx3)' }}>Deals conclus par mois · {product}</p>
          <LineAreaChart data={data.deals} color="#4A90D9" yLabel="" />
          <div className="flex justify-between mt-2">
            {MONTHS.map(m => <span key={m} className="text-[10px] font-mono" style={{ color: 'var(--tx3)' }}>{m}</span>)}
          </div>
        </div>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-2 gap-4">
        {/* Regional */}
        <div style={CARD}>
          <p className="text-[13px] font-semibold" style={{ color: 'var(--tx)' }}>Répartition par région</p>
          <p className="text-[11px] font-mono mt-0.5 mb-4" style={{ color: 'var(--tx3)' }}>Part du CA total par zone</p>
          <div className="flex items-center gap-6">
            <DonutChart data={REGIONS} />
            <div className="flex-1 space-y-2">
              {REGIONS.map(r => (
                <div key={r.label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full shrink-0" style={{ background: r.color }} />
                    <span className="text-[12px]" style={{ color: 'var(--tx2)' }}>{r.label}</span>
                  </div>
                  <span className="text-[12px] font-mono font-semibold" style={{ color: 'var(--tx)' }}>{r.pct}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Funnel */}
        <div style={CARD}>
          <p className="text-[13px] font-semibold" style={{ color: 'var(--tx)' }}>Entonnoir de conversion</p>
          <p className="text-[11px] font-mono mt-0.5 mb-4" style={{ color: 'var(--tx3)' }}>Statut global des deals dans le pipeline</p>
          <div className="space-y-2.5">
            {[
              { label: 'Prospects',    count: 320, color: '#4A90D9' },
              { label: 'Qualifiés',    count: 210, color: '#9B59B6' },
              { label: 'Propositions', count: 120, color: '#E67E22' },
              { label: 'Négociations', count:  58, color: '#2ECC71' },
              { label: 'Conclus',      count:  24, color: '#EF4444' },
            ].map((item, _, arr) => (
              <div key={item.label}>
                <div className="flex justify-between mb-1">
                  <span className="text-[12px]" style={{ color: 'var(--tx2)' }}>{item.label}</span>
                  <span className="text-[12px] font-mono font-semibold" style={{ color: 'var(--tx)' }}>{item.count}</span>
                </div>
                <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg4)' }}>
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${(item.count / arr[0].count) * 100}%`, background: item.color }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-4 pt-4" style={{ borderTop: '1px solid var(--brd)' }}>
            {[
              { v: '14.5%', l: 'Conversion',  c: 'var(--c-green)' },
              { v: '1 245 €', l: 'Val. moy.', c: 'var(--brand)'   },
              { v: '87.3%', l: 'Rétention',   c: 'var(--c-amber)' },
            ].map(k => (
              <div key={k.l} className="text-center">
                <div className="text-[16px] font-semibold font-mono" style={{ color: k.c }}>{k.v}</div>
                <div className="text-[10px] font-mono mt-0.5" style={{ color: 'var(--tx3)' }}>{k.l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
