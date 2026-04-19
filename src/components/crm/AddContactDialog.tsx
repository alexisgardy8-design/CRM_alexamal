import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Plus } from 'lucide-react';
import { useCRM } from '@/context/CRMContext';
import { Contact, Department, SeniorityLevel, Relevance } from '@/types/crm';
import { calculateScore } from '@/utils/scoring';
import { getTriggerEventsByCompany } from '@/data/mockData';
import { toast } from 'sonner';

const DEPARTMENTS: Department[] = ['HR', 'Legal', 'RSE', 'C-Suite', 'Management', 'Other'];
const SENIORITY_LEVELS: SeniorityLevel[] = ['C-Suite', 'VP', 'Director', 'Manager', 'Staff'];

export function AddContactDialog() {
  const { selectedCompany, addContact, scoringWeights } = useCRM();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    jobTitle: '',
    department: 'HR' as Department,
    email: '',
    linkedinUrl: '',
    seniorityLevel: 'Manager' as SeniorityLevel,
    isWarm: false,
    warmConnection: '',
  });

  const updateField = (field: string, value: string | boolean) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    if (!form.firstName.trim() || !form.lastName.trim() || !form.jobTitle.trim()) {
      toast.error('Veuillez remplir au moins le nom, prénom et titre.');
      return;
    }

    const hasTrigger = getTriggerEventsByCompany(selectedCompany.id).length > 0;
    const weights = {
      titleRelevance: scoringWeights.titleRelevance / 100,
      seniorityLevel: scoringWeights.seniorityLevel / 100,
      departmentMatch: scoringWeights.departmentMatch / 100,
      internalConnection: scoringWeights.internalConnection / 100,
      companySize: scoringWeights.companySize / 100,
      triggerEvent: scoringWeights.triggerEvent / 100,
    };

    const tempContact: Contact = {
      id: `c-${Date.now()}`,
      ...form,
      relevance: 'Medium' as Relevance,
      score: 0,
      companyId: selectedCompany.id,
    };

    const { total } = calculateScore(tempContact, selectedCompany.headcount, hasTrigger, weights);
    const relevance: Relevance = total >= 70 ? 'High' : total >= 40 ? 'Medium' : 'Low';

    const newContact: Contact = { ...tempContact, score: total, relevance };
    addContact(newContact);
    toast.success(`${form.firstName} ${form.lastName} ajouté avec succès.`);
    setForm({ firstName: '', lastName: '', jobTitle: '', department: 'HR', email: '', linkedinUrl: '', seniorityLevel: 'Manager', isWarm: false, warmConnection: '' });
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="text-xs">
          <Plus className="h-3.5 w-3.5 mr-1" />Ajouter
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Ajouter un contact</DialogTitle>
          <DialogDescription>Créer un nouveau prospect pour {selectedCompany.name}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 py-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs">Prénom *</Label>
              <Input value={form.firstName} onChange={e => updateField('firstName', e.target.value)} className="h-8 text-sm" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Nom *</Label>
              <Input value={form.lastName} onChange={e => updateField('lastName', e.target.value)} className="h-8 text-sm" />
            </div>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Titre du poste *</Label>
            <Input value={form.jobTitle} onChange={e => updateField('jobTitle', e.target.value)} className="h-8 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs">Département</Label>
              <Select value={form.department} onValueChange={v => updateField('department', v)}>
                <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {DEPARTMENTS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Séniorité</Label>
              <Select value={form.seniorityLevel} onValueChange={v => updateField('seniorityLevel', v)}>
                <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {SENIORITY_LEVELS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Email</Label>
            <Input type="email" value={form.email} onChange={e => updateField('email', e.target.value)} className="h-8 text-sm" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">LinkedIn URL</Label>
            <Input value={form.linkedinUrl} onChange={e => updateField('linkedinUrl', e.target.value)} className="h-8 text-sm" />
          </div>
          <div className="flex items-center justify-between">
            <Label className="text-xs">Contact warm (connexion interne)</Label>
            <Switch checked={form.isWarm} onCheckedChange={v => updateField('isWarm', v)} />
          </div>
          {form.isWarm && (
            <div className="space-y-1">
              <Label className="text-xs">Nom de la connexion Responsage</Label>
              <Input value={form.warmConnection} onChange={e => updateField('warmConnection', e.target.value)} className="h-8 text-sm" />
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" size="sm" onClick={() => setOpen(false)}>Annuler</Button>
          <Button size="sm" onClick={handleSubmit}>Ajouter le contact</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}