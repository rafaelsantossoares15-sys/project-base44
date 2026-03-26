import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useCards, useBanks } from '../hooks/useFinanceData';
import PageHeader from '../components/shared/PageHeader';
import EmptyState from '../components/shared/EmptyState';
import AmountDisplay from '../components/shared/AmountDisplay';
import { CreditCard, Plus, Edit2, Trash2, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';

export default function CardsManage() {
  const { data: cards } = useCards();
  const { data: banks } = useBanks();
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ name: '', bank_id: '', total_limit: '', closing_day: '', due_day: '' });
  const queryClient = useQueryClient();
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const saveMutation = useMutation({
    mutationFn: async () => {
      const data = { ...form, total_limit: Number(form.total_limit) || 0, closing_day: Number(form.closing_day) || 1, due_day: Number(form.due_day) || 10 };
      if (editId) await base44.entities.Card.update(editId, data);
      else await base44.entities.Card.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cards'] });
      setOpen(false);
      setForm({ name: '', bank_id: '', total_limit: '', closing_day: '', due_day: '' });
      setEditId(null);
      toast.success('Salvo!');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Card.delete(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['cards'] }); toast.success('Removido!'); },
  });

  const startEdit = (c) => {
    setForm({ name: c.name, bank_id: c.bank_id || '', total_limit: c.total_limit?.toString() || '', closing_day: c.closing_day?.toString() || '', due_day: c.due_day?.toString() || '' });
    setEditId(c.id);
    setOpen(true);
  };

  return (
    <div className="min-h-screen">
      <PageHeader title="Cartões" subtitle="Gerencie seus cartões" right={
        <div className="flex gap-2">
          <Link to="/profile"><Button size="icon" variant="ghost" className="rounded-full"><ArrowLeft className="w-5 h-5" /></Button></Link>
          <Dialog open={open} onOpenChange={v => { setOpen(v); if (!v) { setEditId(null); setForm({ name: '', bank_id: '', total_limit: '', closing_day: '', due_day: '' }); } }}>
            <DialogTrigger asChild><Button size="icon" variant="outline" className="rounded-full w-10 h-10"><Plus className="w-5 h-5" /></Button></DialogTrigger>
            <DialogContent className="rounded-2xl">
              <DialogHeader><DialogTitle>{editId ? 'Editar' : 'Novo'} cartão</DialogTitle></DialogHeader>
              <div className="space-y-4 mt-2">
                <div><Label className="text-xs">Nome</Label><Input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Ex: Nubank Gold" className="h-11 rounded-xl mt-1" /></div>
                {banks && banks.length > 0 && (
                  <div><Label className="text-xs">Banco emissor</Label>
                    <Select value={form.bank_id} onValueChange={v => set('bank_id', v)}>
                      <SelectTrigger className="h-11 rounded-xl mt-1"><SelectValue placeholder="Selecionar" /></SelectTrigger>
                      <SelectContent>{banks.map(b => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                )}
                <div><Label className="text-xs">Limite total (R$)</Label><Input type="number" value={form.total_limit} onChange={e => set('total_limit', e.target.value)} className="h-11 rounded-xl mt-1" /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label className="text-xs">Dia fechamento</Label><Input type="number" min={1} max={31} value={form.closing_day} onChange={e => set('closing_day', e.target.value)} className="h-11 rounded-xl mt-1" /></div>
                  <div><Label className="text-xs">Dia vencimento</Label><Input type="number" min={1} max={31} value={form.due_day} onChange={e => set('due_day', e.target.value)} className="h-11 rounded-xl mt-1" /></div>
                </div>
                <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending} className="w-full h-11 rounded-xl">{saveMutation.isPending ? 'Salvando...' : 'Salvar'}</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      } />
      {!cards || cards.length === 0 ? (
        <EmptyState icon={CreditCard} title="Nenhum cartão" description="Adicione seus cartões de crédito." />
      ) : (
        <div className="px-5 space-y-2">
          {cards.map((c, i) => {
            const available = (c.total_limit || 0) - (c.used_limit || 0);
            return (
              <motion.div key={c.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                className="bg-card rounded-xl border border-border p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center"><CreditCard className="w-5 h-5 text-primary" /></div>
                    <div>
                      <p className="font-medium text-sm">{c.name}</p>
                      <p className="text-xs text-muted-foreground">Fecha dia {c.closing_day} • Vence dia {c.due_day}</p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => startEdit(c)}><Edit2 className="w-3.5 h-3.5" /></Button>
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => deleteMutation.mutate(c.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
                  </div>
                </div>
                <div className="mt-3">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-muted-foreground">Usado: R$ {(c.used_limit || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                    <span className="text-muted-foreground">Disponível: R$ {available.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="w-full h-1.5 bg-muted rounded-full"><div className="h-full bg-primary rounded-full" style={{ width: `${c.total_limit ? Math.min(((c.used_limit || 0) / c.total_limit) * 100, 100) : 0}%` }} /></div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}