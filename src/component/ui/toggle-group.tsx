Alex
alexiss8172
Dans un appel

Elastik — 01/09/2023 15:29
tu joues avec tt le monde
Alex — 01/09/2023 15:37
ouai mais meme je joues pr la deconne flm de tryhard le jeu
Elastik — 01/09/2023 15:48
mais c'esrt en déconne hein
juste ils te disent les sspots
c'est broken
Alex — 01/09/2023 15:57
ok
la dcp flm mais pk pas
Elastik — 01/09/2023 15:58
tkt
demain on se fait une session trkl stv
Alex — 01/09/2023 16:49
vasy
Alex
 a commencé un appel qui a duré une heure. — 23/03/2026 17:44
Elastik — 23/03/2026 18:12
https://prospect-network.lovable.app/
Lovable App
Lovable Generated Project

Elastik — 06/04/2026 21:17
https://discord.gg/MxrBS7cN
Alex — 06/04/2026 22:10
guette insta
hesite pas si t as noté des ameliorations ou si hadri l as fait a m envoyer les notes
Elastik
 a commencé un appel qui a duré 21 minutes. — 06/04/2026 22:12
Alex — 15/04/2026 17:37
hello appel quand tu veux je m'envoi juste un game de herthstone pr faire une pause sur le taff
dans 10 min jss dispo si t chaud
Elastik — 15/04/2026 17:38
ouais
appelle quand tu finis ta game
Alex
 a commencé un appel qui a duré 2 heures. — 15/04/2026 17:47
Elastik — 15/04/2026 18:43
https://prospectessai.lovable.app/
Prospect test
Projet test de CRM interactif
Prospect test
Elastik — Hier à 11:37
Image
Alex — 11:14
C bon
Si ça replante faut juste cliquer sur réveiller l app quand tu suis le lien que j ai mis sur le grp
Comme je paye pas de server ils la mettent vite en veille
Tu as manqué un appel de 
Elastik
 qui a duré 3 minutes. — 14:02
Alex — 14:11
J arrive sur l ordi chef
5 min
Elastik — 14:13
tkt
Alex
 a commencé un appel qui a duré 3 minutes. — 14:17
Alex — 14:18
vsy quand tu veux
Clyde
APP
 — 14:20
Apparemment, ça fait plus de 3 minutes que tu es tout(e) seul(e) dans cet appel. La patrouille de la bande passante m'a demandé de te déconnecter pour économiser de la bande passante. Ce genre de truc, ça ne pousse pas sur les arbres !
Toi seul(e) peux voir celui-ci — Rejeter le message
Alex — 14:21
appel quand t'es dispo
@Elastik
Elastik
 a commencé un appel qui a duré 6 minutes. — 14:28
Alex — 14:28
on m entends?
j entends rien je comprends pas jsuis sur les airpods
Elastik — 14:29
je t'entends pas
Alex — 14:29
je t entends
Elastik — 14:31
tu m'entends plus
Alex — 14:32
ptn
Elastik — 14:32
et je t'entends plus
Alex — 14:32
ok la je t entends mdr
mais pas micro
Elastik — 14:33
tu m'entends pas mais je t'entends
Elastik
 a commencé un appel qui a duré une minute. — 14:33
Alex — 14:34
Att mdr
Vsy WhatsApp
Elastik — 14:35
ok
Alex
 a commencé un appel. — 14:41
Alex — 14:56
Image
Elastik — 15:00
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
... (45lignes restantes)

AddContactDialog.tsx
7 Ko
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

ContactCard.tsx
4 Ko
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
... (4lignes restantes)

ContactDetailPanel.tsx
6 Ko
import { useRef, useEffect, useState, useCallback } from 'react';
import * as d3 from 'd3';
import { Contact, Connection, Department } from '@/types/crm';
import { getDepartmentHex } from '@/data/mockData';

interface NetworkGraphProps {

NetworkGraph.tsx
5 Ko
Image
Image
import { ReactNode } from 'react';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from './AppSidebar';
import { useCRM } from '@/context/CRMContext';
import { companies } from '@/data/mockData';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

AppLayout.tsx
3 Ko
import { LayoutDashboard, Search, Share2, BookmarkCheck, Settings, Zap, Database } from 'lucide-react';
import { NavLink } from '@/components/NavLink';
import { useLocation } from 'react-router-dom';
import {
  Sidebar,
  SidebarContent,

AppSidebar.tsx
4 Ko
Image
import * as React from "react";
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";

accordion.tsx
2 Ko
import * as React from "react";
import * as AlertDialogPrimitive from "@radix-ui/react-alert-dialog";

import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

alert-dialog.tsx
5 Ko
import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const alertVariants = cva(

alert.tsx
2 Ko
import * as AspectRatioPrimitive from "@radix-ui/react-aspect-ratio";

const AspectRatio = AspectRatioPrimitive.Root;

export { AspectRatio };
aspect-ratio.tsx
1 Ko
import * as React from "react";
import * as AvatarPrimitive from "@radix-ui/react-avatar";

import { cn } from "@/lib/utils";

const Avatar = React.forwardRef<

avatar.tsx
2 Ko
import * as React from "react";
import { type DialogProps } from "@radix-ui/react-dialog";
import { Command as CommandPrimitive } from "cmdk";
import { Search } from "lucide-react";

import { cn } from "@/lib/utils";

command.tsx
5 Ko
import * as CollapsiblePrimitive from "@radix-ui/react-collapsible";

const Collapsible = CollapsiblePrimitive.Root;

const CollapsibleTrigger = CollapsiblePrimitive.CollapsibleTrigger;

collapsible.tsx
1 Ko
import * as React from "react";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

checkbox.tsx
2 Ko
import * as React from "react";
import * as RechartsPrimitive from "recharts";

import { cn } from "@/lib/utils";

// Format: { THEME_NAME: CSS_SELECTOR }

chart.tsx
10 Ko
import * as React from "react";
import useEmblaCarousel, { type UseEmblaCarouselType } from "embla-carousel-react";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

carousel.tsx
7 Ko
import * as React from "react";

import { cn } from "@/lib/utils";

const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("rounded-lg border bg-card text-card-foreground shadow-sm", className)} {...props} />

card.tsx
2 Ko
import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DayPicker } from "react-day-picker";

import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

calendar.tsx
3 Ko
import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

button.tsx
2 Ko
import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { ChevronRight, MoreHorizontal } from "lucide-react";

import { cn } from "@/lib/utils";

breadcrumb.tsx
3 Ko
import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(

badge.tsx
2 Ko
import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";

import { cn } from "@/lib/utils";

dialog.tsx
4 Ko
import * as React from "react";
import * as ContextMenuPrimitive from "@radix-ui/react-context-menu";
import { Check, ChevronRight, Circle } from "lucide-react";

import { cn } from "@/lib/utils";

context-menu.tsx
8 Ko
import * as React from "react";
import * as MenubarPrimitive from "@radix-ui/react-menubar";
import { Check, ChevronRight, Circle } from "lucide-react";

import { cn } from "@/lib/utils";

menubar.tsx
8 Ko
import * as React from "react";
import * as LabelPrimitive from "@radix-ui/react-label";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

label.tsx
1 Ko
import * as React from "react";

import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {

input.tsx
1 Ko
import * as React from "react";
import { OTPInput, OTPInputContext } from "input-otp";
import { Dot } from "lucide-react";

import { cn } from "@/lib/utils";

input-otp.tsx
3 Ko
import * as React from "react";
import * as HoverCardPrimitive from "@radix-ui/react-hover-card";

import { cn } from "@/lib/utils";

const HoverCard = HoverCardPrimitive.Root;

hover-card.tsx
2 Ko
import * as React from "react";
import * as LabelPrimitive from "@radix-ui/react-label";
import { Slot } from "@radix-ui/react-slot";
import { Controller, ControllerProps, FieldPath, FieldValues, FormProvider, useFormContext } from "react-hook-form";

import { cn } from "@/lib/utils";

form.tsx
5 Ko
import * as React from "react";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import { Check, ChevronRight, Circle } from "lucide-react";

import { cn } from "@/lib/utils";

dropdown-menu.tsx
8 Ko
import * as React from "react";
import { Drawer as DrawerPrimitive } from "vaul";

import { cn } from "@/lib/utils";

const Drawer = ({ shouldScaleBackground = true, ...props }: React.ComponentProps<typeof DrawerPrimitive.Root>) => (

drawer.tsx
3 Ko
import * as SheetPrimitive from "@radix-ui/react-dialog";
import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";
import * as React from "react";

import { cn } from "@/lib/utils";

sheet.tsx
5 Ko
import * as React from "react";
import * as SeparatorPrimitive from "@radix-ui/react-separator";

import { cn } from "@/lib/utils";

const Separator = React.forwardRef<

separator.tsx
1 Ko
import * as React from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown, ChevronUp } from "lucide-react";

import { cn } from "@/lib/utils";

select.tsx
6 Ko
import * as React from "react";
import * as ScrollAreaPrimitive from "@radix-ui/react-scroll-area";

import { cn } from "@/lib/utils";

const ScrollArea = React.forwardRef<

scroll-area.tsx
2 Ko
import { GripVertical } from "lucide-react";
import * as ResizablePrimitive from "react-resizable-panels";

import { cn } from "@/lib/utils";

const ResizablePanelGroup = ({ className, ...props }: React.ComponentProps<typeof ResizablePrimitive.PanelGroup>) => (

resizable.tsx
2 Ko
import * as React from "react";
import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import { Circle } from "lucide-react";

import { cn } from "@/lib/utils";

radio-group.tsx
2 Ko
import * as React from "react";
import * as ProgressPrimitive from "@radix-ui/react-progress";

import { cn } from "@/lib/utils";

const Progress = React.forwardRef<

progress.tsx
1 Ko
import * as React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";

import { cn } from "@/lib/utils";

const Popover = PopoverPrimitive.Root;

popover.tsx
2 Ko
import * as React from "react";
import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";

import { cn } from "@/lib/utils";
import { ButtonProps, buttonVariants } from "@/components/ui/button";

pagination.tsx
3 Ko
import * as React from "react";
import * as NavigationMenuPrimitive from "@radix-ui/react-navigation-menu";
import { cva } from "class-variance-authority";
import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";

navigation-menu.tsx
6 Ko
import { useToast } from "@/hooks/use-toast";
import { Toast, ToastClose, ToastDescription, ToastProvider, ToastTitle, ToastViewport } from "@/components/ui/toast";

export function Toaster() {
  const { toasts } = useToast();

toaster.tsx
1 Ko
import * as React from "react";
import * as ToastPrimitives from "@radix-ui/react-toast";
import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";

import { cn } from "@/lib/utils";

toast.tsx
5 Ko
import * as React from "react";

import { cn } from "@/lib/utils";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

textarea.tsx
1 Ko
import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";

import { cn } from "@/lib/utils";

const Tabs = TabsPrimitive.Root;

tabs.tsx
2 Ko
import * as React from "react";

import { cn } from "@/lib/utils";

const Table = React.forwardRef<HTMLTableElement, React.HTMLAttributes<HTMLTableElement>>(
  ({ className, ...props }, ref) => (

table.tsx
3 Ko
import * as React from "react";
import * as SwitchPrimitives from "@radix-ui/react-switch";

import { cn } from "@/lib/utils";

const Switch = React.forwardRef<

switch.tsx
2 Ko
import { useTheme } from "next-themes";
import { Toaster as Sonner, toast } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {

sonner.tsx
1 Ko
import * as React from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";

import { cn } from "@/lib/utils";

const Slider = React.forwardRef<

slider.tsx
2 Ko
import { cn } from "@/lib/utils";

function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("animate-pulse rounded-md bg-muted", className)} {...props} />;
}

skeleton.tsx
1 Ko
import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { VariantProps, cva } from "class-variance-authority";
import { PanelLeft } from "lucide-react";

import { useIsMobile } from "@/hooks/use-mobile";

sidebar.tsx
23 Ko
import { useToast, toast } from "@/hooks/use-toast";

export { useToast, toast };
use-toast.ts
1 Ko
import * as React from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";

import { cn } from "@/lib/utils";

const TooltipProvider = TooltipPrimitive.Provider;

tooltip.tsx
2 Ko
import * as React from "react";
import * as TogglePrimitive from "@radix-ui/react-toggle";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

toggle.tsx
2 Ko
import * as React from "react";
import * as ToggleGroupPrimitive from "@radix-ui/react-toggle-group";
import { type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";
import { toggleVariants } from "@/components/ui/toggle";

toggle-group.tsx
2 Ko
Elastik — 15:07
Image
import { NavLink as RouterNavLink, NavLinkProps } from "react-router-dom";
import { forwardRef } from "react";
import { cn } from "@/lib/utils";

interface NavLinkCompatProps extends Omit<NavLinkProps, "className"> {
  className?: string;

NavLink.tsx
1 Ko
Image
import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import { Company, Contact, Department } from '@/types/crm';
import { companies, contacts as initialContacts } from '@/data/mockData';

export interface ScoringWeights {
  titleRelevance: number;

CRMContext.tsx
3 Ko

import { Company, Contact, Connection, TriggerEvent, Department, OutreachSuggestion } from '@/types/crm';

export const companies: Company[] = [
  {
    id: 'axa',
    name: 'AXA',

mockData.ts
12 Ko

import * as React from "react";

import type { ToastActionElement, ToastProps } from "@/components/ui/toast";

const TOAST_LIMIT = 1;
const TOAST_REMOVE_DELAY = 1000000;

use-toast-2.ts
4 Ko
import { Company, Contact, Connection, TriggerEvent, Department, OutreachSuggestion } from '@/types/crm';

export const companies: Company[] = [
  {
    id: 'axa',
    name: 'AXA',

mockData.ts
12 Ko

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

utils.ts
1 Ko

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useCRM, DEFAULT_WEIGHTS, ScoringWeights } from '@/context/CRMContext';
import { RotateCcw } from 'lucide-react';

Settings.tsx
5 Ko
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BookmarkCheck } from 'lucide-react';

export default function SavedLists() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">

SavedLists.tsx
1 Ko
import { useState, useMemo } from 'react';
import { useCRM } from '@/context/CRMContext';
import { getContactsByCompany } from '@/data/mockData';
import { ContactCard } from '@/components/crm/ContactCard';
import { ContactDetailPanel } from '@/components/crm/ContactDetailPanel';
import { Input } from '@/components/ui/input';

Prospecting.tsx
5 Ko
import { useLocation } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();

NotFound.tsx
1 Ko
import { useState, useCallback } from 'react';
import { useCRM } from '@/context/CRMContext';
import { getContactsByCompany, getConnectionsByCompany, getDepartmentColor } from '@/data/mockData';
import { NetworkGraph } from '@/components/crm/NetworkGraph';
import { ContactDetailPanel } from '@/components/crm/ContactDetailPanel';
import { Contact, Department } from '@/types/crm';

NetworkMap.tsx
3 Ko
import { Navigate } from 'react-router-dom';

export default function Index() {
  return <Navigate to="/" replace />;
}
Index.tsx
1 Ko
import { useState, useMemo } from 'react';
import { useCRM } from '@/context/CRMContext';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Search, ArrowUpDown } from 'lucide-react';

Database.tsx
5 Ko
import { useCRM } from '@/context/CRMContext';
import { getContactsByCompany, getTriggerEventsByCompany, getOutreachByCompany, getDepartmentColor, contacts as allContacts } from '@/data/mockData';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, Users, TrendingUp, Calendar, Flame, Mail, ExternalLink, Phone, ArrowRight } from 'lucide-react';
import { Department } from '@/types/crm';

Dashboard.tsx
9 Ko

import "@testing-library/jest-dom";

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,

setup.ts
1 Ko
import { describe, it, expect } from "vitest";

describe("example", () => {
  it("should pass", () => {
    expect(true).toBe(true);
  });

example.test.ts
1 Ko

export type Department = 'HR' | 'Legal' | 'RSE' | 'C-Suite' | 'Management' | 'Other';
export type Relevance = 'High' | 'Medium' | 'Low';
export type SeniorityLevel = 'C-Suite' | 'VP' | 'Director' | 'Manager' | 'Staff';
export type OutreachChannel = 'LinkedIn' | 'Email' | 'Phone';

export interface Contact {

crm.ts
2 Ko

import { Contact, Department, SeniorityLevel } from '@/types/crm';

interface ScoreFactors {
  titleRelevance: number;
  seniorityLevel: number;
  departmentMatch: number;

scoring.ts
3 Ko

#root {
  max-width: 1280px;
  margin: 0 auto;
  padding: 2rem;
  text-align: center;
}

App.css
1 Ko

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CRMProvider } from "@/context/CRMContext";

App.tsx
2 Ko

@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');

@tailwind base;
@tailwind components;
@tailwind utilities;

index.css
4 Ko
Elastik — 15:15

import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);
main.tsx
1 Ko

/// <reference types="vite/client" />
vite-env.d.ts
1 Ko

Type de fichier joint : unknown
gitignore
253 bytes

{
  "lockfileVersion": 1,
  "configVersion": 1,
  "workspaces": {
    "": {
      "name": "vite_react_shadcn_ts",... (124Korestants)

bun.lock
174 Ko

{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "default",
  "rsc": false,
  "tsx": true,
  "tailwind": {

components.json
1 Ko

import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";

eslint.config.js
1 Ko

<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <!-- TODO: Set the document title to the name of your application -->

index.html
2 Ko

{
  "name": "vite_react_shadcn_ts",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {

package.json
3 Ko

export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};

postcss.config.js
1 Ko

# Welcome to your Lovable project

TODO: Document your project here
README.md
1 Ko

import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",

tailwind.config.ts
4 Ko

{
  "compilerOptions": {
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "jsx": "react-jsx",
    "lib": [

tsconfig.app.json
1 Ko

{
  "compilerOptions": {
    "allowJs": true,
    "noImplicitAny": false,
    "noUnusedLocals": false,
    "noUnusedParameters": false,

tsconfig.json
1 Ko

{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2023"],
    "module": "ESNext",
    "skipLibCheck": true,

tsconfig.node.json
1 Ko

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/

vite.config.ts
1 Ko

import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react-swc";
import path from "path";

export default defineConfig({
  plugins: [react()],

vitest.config.ts
1 Ko
﻿
import * as React from "react";
import * as ToggleGroupPrimitive from "@radix-ui/react-toggle-group";
import { type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";
import { toggleVariants } from "@/components/ui/toggle";

const ToggleGroupContext = React.createContext<VariantProps<typeof toggleVariants>>({
  size: "default",
  variant: "default",
});

const ToggleGroup = React.forwardRef<
  React.ElementRef<typeof ToggleGroupPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof ToggleGroupPrimitive.Root> & VariantProps<typeof toggleVariants>
>(({ className, variant, size, children, ...props }, ref) => (
  <ToggleGroupPrimitive.Root ref={ref} className={cn("flex items-center justify-center gap-1", className)} {...props}>
    <ToggleGroupContext.Provider value={{ variant, size }}>{children}</ToggleGroupContext.Provider>
  </ToggleGroupPrimitive.Root>
));

ToggleGroup.displayName = ToggleGroupPrimitive.Root.displayName;

const ToggleGroupItem = React.forwardRef<
  React.ElementRef<typeof ToggleGroupPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof ToggleGroupPrimitive.Item> & VariantProps<typeof toggleVariants>
>(({ className, children, variant, size, ...props }, ref) => {
  const context = React.useContext(ToggleGroupContext);

  return (
    <ToggleGroupPrimitive.Item
      ref={ref}
      className={cn(
        toggleVariants({
          variant: context.variant || variant,
          size: context.size || size,
        }),
        className,
      )}
      {...props}
    >
      {children}
    </ToggleGroupPrimitive.Item>
  );
});

ToggleGroupItem.displayName = ToggleGroupPrimitive.Item.displayName;

export { ToggleGroup, ToggleGroupItem };