import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useCRM, DEFAULT_WEIGHTS, ScoringWeights } from '@/context/CRMContext';
import { RotateCcw } from 'lucide-react';
import { toast } from 'sonner';

interface WeightSliderProps {
  label: string;
  description: string;
  value: number;
  onChange: (v: number) => void;
}

function WeightSlider({ label, description, value, onChange }: WeightSliderProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div>
          <Label className="text-sm font-medium">{label}</Label>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
        <span className="text-sm font-bold text-primary tabular-nums w-10 text-right">{value}%</span>
      </div>
      <Slider value={[value]} onValueChange={([v]) => onChange(v)} min={0} max={50} step={1} className="w-full" />
    </div>
  );
}

const SCORING_GROUPS = [
  {
    title: '🎯 Fonction',
    description: 'Poids liés au poste et à la position hiérarchique du contact',
    keys: [
      { key: 'titleRelevance' as keyof ScoringWeights, label: 'Pertinence du titre', desc: 'DRH, CHRO, Directeur Juridique = score max' },
      { key: 'seniorityLevel' as keyof ScoringWeights, label: 'Niveau de séniorité', desc: 'C-Suite > VP > Director > Manager' },
      { key: 'departmentMatch' as keyof ScoringWeights, label: 'Département', desc: 'HR, Legal, RSE prioritaires' },
    ],
  },
  {
    title: '🤝 Lien',
    description: 'Poids liés aux connexions internes et au réseau',
    keys: [
      { key: 'internalConnection' as keyof ScoringWeights, label: 'Connexion interne', desc: 'Contact connu chez Responsage (warm path)' },
    ],
  },
  {
    title: '💼 Potentiel de deal',
    description: 'Poids liés au potentiel commercial de l\'opportunité',
    keys: [
      { key: 'companySize' as keyof ScoringWeights, label: 'Taille de l\'entreprise', desc: 'Plus de collaborateurs = plus de sièges' },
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
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">Paramètres de scoring</h2>
          <p className="text-sm text-muted-foreground">Ajustez la pondération des facteurs de scoring des prospects</p>
        </div>
        <Button variant="outline" size="sm" onClick={handleReset}>
          <RotateCcw className="h-3.5 w-3.5 mr-1" />Réinitialiser
        </Button>
      </div>

      <Card className="shadow-card">
        <CardContent className="pt-4 pb-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Total des poids</span>
            <span className={`text-sm font-bold tabular-nums ${totalWeight === 100 ? 'text-accent' : 'text-destructive'}`}>
              {totalWeight}% {totalWeight !== 100 && '(doit être 100%)'}
            </span>
          </div>
        </CardContent>
      </Card>

      {SCORING_GROUPS.map(group => (
        <Card key={group.title} className="shadow-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">{group.title}</CardTitle>
            <CardDescription className="text-xs">{group.description}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {group.keys.map(({ key, label, desc }) => (
              <WeightSlider
                key={key}
                label={label}
                description={desc}
                value={scoringWeights[key]}
                onChange={v => updateWeight(key, v)}
              />
            ))}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}