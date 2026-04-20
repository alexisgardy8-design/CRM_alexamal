import { Slider } from '@/components/ui/slider';
import { useCRM, DEFAULT_WEIGHTS, ScoringWeights } from '@/context/CRMContext';
import { RotateCcw } from 'lucide-react';
import { toast } from 'sonner';

interface WeightRowProps {
  label: string;
  description: string;
  value: number;
  onChange: (v: number) => void;
}

function WeightRow({ label, description, value, onChange }: WeightRowProps) {
  return (
    <div
      className="flex items-center gap-6 py-4"
      style={{ borderBottom: '1px solid var(--brd)' }}
    >
      <div className="flex-1 min-w-0">
        <p className="text-[13px] font-medium" style={{ color: 'var(--tx)' }}>{label}</p>
        <p className="text-[12px] mt-0.5" style={{ color: 'var(--tx3)' }}>{description}</p>
      </div>
      <div className="flex items-center gap-4 w-56 shrink-0">
        <Slider
          value={[value]}
          onValueChange={([v]) => onChange(v)}
          min={0} max={50} step={1}
          className="flex-1"
        />
        <span className="text-[13px] font-mono font-semibold w-10 text-right" style={{ color: 'var(--brand)' }}>
          {value}%
        </span>
      </div>
    </div>
  );
}

const SCORING_GROUPS = [
  {
    title: 'Fonction',
    description: 'Poids liés au poste et à la position hiérarchique du contact',
    keys: [
      { key: 'titleRelevance' as keyof ScoringWeights, label: 'Pertinence du titre', desc: 'DRH, CHRO, Directeur Juridique = score max' },
      { key: 'seniorityLevel' as keyof ScoringWeights, label: 'Niveau de séniorité', desc: 'C-Suite > VP > Director > Manager' },
      { key: 'departmentMatch' as keyof ScoringWeights, label: 'Département', desc: 'HR, Legal, RSE prioritaires' },
    ],
  },
  {
    title: 'Lien',
    description: 'Poids liés aux connexions internes et au réseau',
    keys: [
      { key: 'internalConnection' as keyof ScoringWeights, label: 'Connexion interne', desc: 'Contact connu chez Responsage (warm path)' },
    ],
  },
  {
    title: 'Potentiel de deal',
    description: "Poids liés au potentiel commercial de l'opportunité",
    keys: [
      { key: 'companySize' as keyof ScoringWeights, label: "Taille de l'entreprise", desc: 'Plus de collaborateurs = plus de sièges' },
      { key: 'triggerEvent' as keyof ScoringWeights, label: 'Événement déclencheur', desc: 'Nouvelle nomination, initiative RSE, presse...' },
    ],
  },
];

export default function SettingsPage() {
  const { scoringWeights, setScoringWeights } = useCRM();

  const totalWeight = Object.values(scoringWeights).reduce((a, b) => a + b, 0);

  const updateWeight = (key: keyof ScoringWeights, value: number) => {
    setScoringWeights({ ...scoringWeights, [key]: value });
  };

  const handleReset = () => {
    setScoringWeights(DEFAULT_WEIGHTS);
    toast.success('Pondérations réinitialisées aux valeurs par défaut.');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-[15px] font-semibold" style={{ color: 'var(--tx)', letterSpacing: '-0.3px' }}>Paramètres de scoring</h2>
          <p className="text-[12px] font-mono mt-0.5" style={{ color: 'var(--tx3)' }}>Pondération des facteurs de scoring</p>
        </div>
        <button
          onClick={handleReset}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[13px] font-medium transition-all"
          style={{ border: '1px solid var(--brd)', color: 'var(--tx2)', background: 'transparent' }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--bg3)'; (e.currentTarget as HTMLElement).style.color = 'var(--tx)'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = ''; (e.currentTarget as HTMLElement).style.color = 'var(--tx2)'; }}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Réinitialiser
        </button>
      </div>

      {/* Total */}
      <div
        className="flex items-center justify-between px-5 py-3 rounded-[10px]"
        style={{ background: 'var(--bg2)', border: '1px solid var(--brd)' }}
      >
        <span className="text-[13px] font-medium" style={{ color: 'var(--tx)' }}>Total des poids</span>
        <span
          className="text-[13px] font-bold font-mono"
          style={{ color: totalWeight === 100 ? 'var(--c-green)' : 'var(--c-red)' }}
        >
          {totalWeight}% {totalWeight !== 100 && '(doit être 100%)'}
        </span>
      </div>

      {/* Groups */}
      {SCORING_GROUPS.map(group => (
        <div
          key={group.title}
          className="rounded-[10px] overflow-hidden"
          style={{ background: 'var(--bg2)', border: '1px solid var(--brd)' }}
        >
          <div className="px-5 py-4" style={{ borderBottom: '1px solid var(--brd)' }}>
            <p className="text-[13px] font-semibold" style={{ color: 'var(--tx)', letterSpacing: '-0.2px' }}>{group.title}</p>
            <p className="text-[12px] mt-0.5" style={{ color: 'var(--tx3)' }}>{group.description}</p>
          </div>
          <div className="px-5">
            {group.keys.map(({ key, label, desc }) => (
              <WeightRow
                key={key}
                label={label}
                description={desc}
                value={scoringWeights[key]}
                onChange={v => updateWeight(key, v)}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
