import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGoals, useUserSettings } from '../hooks/useFinanceData';
import PageHeader from '../components/shared/PageHeader';
import EmptyState from '../components/shared/EmptyState';
import { Target, Plus, Edit2, Trash2, ArrowLeft, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import AmountDisplay from '../components/shared/AmountDisplay';

const defaultForm = { name: '', target_amount: '', current_amount: '', deadline: '', is_joint: false, contribution_a: '', contribution_b: '' };

export default function GoalsPage() {
  const { data: goals } = useGoals();
  const { data: settings } = useUserSettings();
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(defaultForm);
  const queryClient = useQueryClient();
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const hasPartner = !!settings?.partner_email;

  const saveMutation = useMutation({
    mutationFn: async () => {
      const data = { ...form, target_amount: Number(form.target_amount), current_amount: Number(form.current_amount) || 0, contribution_a: Number(form.contribution_a) || 0, contribution_b: Number(form.contribution_b) || 0 };
      if (editId) await base44.entities.Goal.update(editId, data);
      else await base44.entities.Goal.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
      setOpen(false); setForm(defaultForm); setEditId(null);
      toast.success('Meta salva!');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Goal.delete(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['goals'] }); toast.success('Meta removida!'); },
  });

  const contributeMutation = useMutation({
    mutationFn: async ({ id, amount, goal }) => {
      await base44.entities.Goal.update(id, {
        current_amount: (goal.current_amount || 0) + Number(amount),
        contribution_b: (goal.contribution_b || 0) + Number(amount),
      });
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['goals'] }); toast.success('Contribuição adicionada!'); },
  });

  const getDaysLeft = (deadline) => {
    if (!deadline) return null;
    const diff = Math.ceil((new Date(deadline) - new Date()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  return (
    <div className="min-h-screen">
      <PageHeader title="Metas" subtitle={hasPartner ? "Metas do casal" : "Suas metas financeiras"}
        right={
          <div className="flex gap-2">
            <Link to="/profile"><Button size="icon" variant="ghost" className="rounded-full"><ArrowLeft className="w-5 h-5" /></Button></Link>
            <Dialog open={open} onOpenChange={v => { setOpen(v); if (!v) { setEditId(null); setForm(defaultForm); } }}>
              <DialogTrigger asChild>
                <Button size="icon" variant="outline" className="rounded-full w-10 h-10"><Plus className="w-5 h-5" /></Button>
              </DialogTrigger>
              <DialogContent className="rounded-2xl">
                <DialogHeader><DialogTitle>{editId ? 'Editar' : 'Nova'} meta</DialogTitle></DialogHeader>
                <div className="space-y-4 mt-2">
                  <div><Label className="text-xs">Nome da meta</Label><Input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Ex: Viagem para Europa" className="h-11 rounded-xl mt-1" /></div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><Label className="text-xs">Valor objetivo (R$)</Label><Input type="number" value={form.target_amount} onChange={e => set('target_amount', e.target.value)} className="h-11 rounded-xl mt-1" /></div>
                    <div><Label className="text-xs">Valor atual (R$)</Label><Input type="number" value={form.current_amount} onChange={e => set('current_amount', e.target.value)} className="h-11 rounded-xl mt-1" /></div>
                  </div>
                  <div><Label className="text-xs">Prazo</Label><Input type="date" value={form.deadline} onChange={e => set('deadline', e.target.value)} className="h-11 rounded-xl mt-1" /></div>
                  {hasPartner && (
                    <div className="flex items-center justify-between bg-muted/50 p-3 rounded-xl">
                      <div className="flex items-center gap-2"><Users className="w-4 h-4 text-muted-foreground" /><Label className="text-sm">Meta conjunta</Label></div>
                      <Switch checked={form.is_joint} onCheckedChange={v => set('is_joint', v)} />
                    </div>
                  )}
                  <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending} className="w-full h-11 rounded-xl">{saveMutation.isPending ? 'Salvando...' : 'Salvar meta'}</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        }
      />

      {(!goals || goals.length === 0) ? (
        <EmptyState icon={Target} title="Nenhuma meta" description="Crie metas financeiras para acompanhar seu progresso." />
      ) : (
        <div className="px-5 space-y-3">
          <AnimatePresence>
            {goals.map((goal, i) => {
              const pct = goal.target_amount > 0 ? Math.min((goal.current_amount / goal.target_amount) * 100, 100) : 0;
              const remaining = (goal.target_amount || 0) - (goal.current_amount || 0);
              const daysLeft = getDaysLeft(goal.deadline);
              const isCompleted = pct >= 100;
              return (
                <motion.div key={goal.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                  className="bg-card rounded-xl border border-border p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium">{goal.name}</h4>
                        {goal.is_joint && <span className="text-[10px] bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">Casal</span>}
                        {isCompleted && <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Concluída!</span>}
                      </div>
                      {daysLeft !== null && !isCompleted && (
                        <p className={`text-xs mt-0.5 ${daysLeft < 0 ? 'text-red-500' : daysLeft < 30 ? 'text-orange-500' : 'text-muted-foreground'}`}>
                          {daysLeft < 0 ? `${Math.abs(daysLeft)} dias atrasada` : `${daysLeft} dias restantes`}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-1">
                      <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => { setForm({ name: goal.name, target_amount: goal.target_amount?.toString(), current_amount: goal.current_amount?.toString(), deadline: goal.deadline || '', is_joint: goal.is_joint ?? false, contribution_a: goal.contribution_a?.toString() || '', contribution_b: goal.contribution_b?.toString() || '' }); setEditId(goal.id); setOpen(true); }}><Edit2 className="w-3 h-3" /></Button>
                      <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive" onClick={() => deleteMutation.mutate(goal.id)}><Trash2 className="w-3 h-3" /></Button>
                    </div>
                  </div>

                  <div className="mb-2">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-muted-foreground">R$ {(goal.current_amount || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                      <span className="font-medium">{pct.toFixed(0)}%</span>
                      <span className="text-muted-foreground">R$ {(goal.target_amount || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div className="w-full h-2.5 bg-muted rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                        className={`h-full rounded-full ${isCompleted ? 'bg-green-500' : 'bg-primary'}`}
                      />
                    </div>
                  </div>

                  {!isCompleted && remaining > 0 && (
                    <div className="flex items-center justify-between mt-2">
                      <p className="text-xs text-muted-foreground">Faltam R$ {remaining.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                      <ContributeButton goal={goal} onContribute={(amt) => contributeMutation.mutate({ id: goal.id, amount: amt, goal })} />
                    </div>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
      <div className="h-8" />
    </div>
  );
}

function ContributeButton({ goal, onContribute }) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState('');
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="h-6 text-xs rounded-lg px-2">+ Contribuir</Button>
      </DialogTrigger>
      <DialogContent className="rounded-2xl">
        <DialogHeader><DialogTitle>Contribuir para a meta</DialogTitle></DialogHeader>
        <div className="space-y-3 mt-2">
          <Input type="number" placeholder="Valor (R$)" value={amount} onChange={e => setAmount(e.target.value)} className="h-11 rounded-xl" />
          <Button className="w-full h-11 rounded-xl" onClick={() => { onContribute(amount); setOpen(false); setAmount(''); }}>Confirmar</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}