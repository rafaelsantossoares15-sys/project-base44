import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useInvestments } from '../hooks/useFinanceData';
import PageHeader from '../components/shared/PageHeader';
import EmptyState from '../components/shared/EmptyState';
import { TrendingUp, Plus, Edit2, Trash2, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import AmountDisplay from '../components/shared/AmountDisplay';

const typeLabels = { fixed_income: 'Renda Fixa', variable_income: 'Renda Variável', crypto: 'Criptomoeda', other: 'Outros' };
const typeColors = { fixed_income: 'bg-blue-100 text-blue-700', variable_income: 'bg-green-100 text-green-700', crypto: 'bg-orange-100 text-orange-700', other: 'bg-gray-100 text-gray-700' };

const defaultForm = { name: '', type: 'fixed_income', invested_amount: '', current_amount: '', application_date: new Date().toISOString().split('T')[0], institution: '' };

export default function InvestmentsPage() {
  const { data: investments } = useInvestments();
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(defaultForm);
  const [typeFilter, setTypeFilter] = useState('all');
  const queryClient = useQueryClient();
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const saveMutation = useMutation({
    mutationFn: async () => {
      const data = { ...form, invested_amount: Number(form.invested_amount), current_amount: Number(form.current_amount) || Number(form.invested_amount) };
      if (editId) await base44.entities.Investment.update(editId, data);
      else await base44.entities.Investment.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['investments'] });
      setOpen(false); setForm(defaultForm); setEditId(null);
      toast.success('Salvo!');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Investment.delete(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['investments'] }); toast.success('Removido!'); },
  });

  const filtered = typeFilter === 'all' ? (investments || []) : (investments || []).filter(i => i.type === typeFilter);

  const totalInvested = (investments || []).reduce((s, i) => s + (i.invested_amount || 0), 0);
  const totalCurrent = (investments || []).reduce((s, i) => s + (i.current_amount || i.invested_amount || 0), 0);
  const totalReturn = totalCurrent - totalInvested;
  const returnPct = totalInvested > 0 ? ((totalReturn / totalInvested) * 100) : 0;

  return (
    <div className="min-h-screen">
      <PageHeader title="Investimentos" subtitle="Seu patrimônio"
        right={
          <div className="flex gap-2">
            <Link to="/profile"><Button size="icon" variant="ghost" className="rounded-full"><ArrowLeft className="w-5 h-5" /></Button></Link>
            <Dialog open={open} onOpenChange={v => { setOpen(v); if (!v) { setEditId(null); setForm(defaultForm); } }}>
              <DialogTrigger asChild>
                <Button size="icon" variant="outline" className="rounded-full w-10 h-10"><Plus className="w-5 h-5" /></Button>
              </DialogTrigger>
              <DialogContent className="rounded-2xl">
                <DialogHeader><DialogTitle>{editId ? 'Editar' : 'Novo'} investimento</DialogTitle></DialogHeader>
                <div className="space-y-4 mt-2">
                  <div><Label className="text-xs">Nome</Label><Input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Ex: CDB Banco X" className="h-11 rounded-xl mt-1" /></div>
                  <div><Label className="text-xs">Tipo</Label>
                    <Select value={form.type} onValueChange={v => set('type', v)}>
                      <SelectTrigger className="h-11 rounded-xl mt-1"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {Object.entries(typeLabels).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><Label className="text-xs">Valor investido</Label><Input type="number" value={form.invested_amount} onChange={e => set('invested_amount', e.target.value)} className="h-11 rounded-xl mt-1" /></div>
                    <div><Label className="text-xs">Valor atual</Label><Input type="number" value={form.current_amount} onChange={e => set('current_amount', e.target.value)} placeholder="Igual ao investido" className="h-11 rounded-xl mt-1" /></div>
                  </div>
                  <div><Label className="text-xs">Instituição</Label><Input value={form.institution} onChange={e => set('institution', e.target.value)} placeholder="Ex: Nubank" className="h-11 rounded-xl mt-1" /></div>
                  <div><Label className="text-xs">Data de aplicação</Label><Input type="date" value={form.application_date} onChange={e => set('application_date', e.target.value)} className="h-11 rounded-xl mt-1" /></div>
                  <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending} className="w-full h-11 rounded-xl">{saveMutation.isPending ? 'Salvando...' : 'Salvar'}</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        }
      />

      {/* Summary */}
      <div className="px-5 mb-4">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl p-5 text-white">
          <p className="text-xs opacity-80 mb-1">Total investido</p>
          <AmountDisplay amount={totalCurrent} size="xl" className="text-white" />
          <div className="flex gap-6 mt-3">
            <div><p className="text-[10px] opacity-70">Aplicado</p><AmountDisplay amount={totalInvested} size="sm" className="text-white" /></div>
            <div><p className="text-[10px] opacity-70">Rentabilidade</p>
              <span className={`text-sm font-bold ${totalReturn >= 0 ? 'text-white' : 'text-red-200'}`}>
                {totalReturn >= 0 ? '+' : ''}R$ {totalReturn.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} ({returnPct >= 0 ? '+' : ''}{returnPct.toFixed(1)}%)
              </span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Type filter */}
      <div className="px-5 mb-4 flex gap-2 overflow-x-auto pb-1">
        {[{ v: 'all', l: 'Todos' }, ...Object.entries(typeLabels).map(([k, v]) => ({ v: k, l: v }))].map(f => (
          <button key={f.v} onClick={() => setTypeFilter(f.v)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${typeFilter === f.v ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-card text-muted-foreground'}`}>
            {f.l}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={TrendingUp} title="Nenhum investimento" description="Registre seus investimentos para acompanhar o patrimônio." />
      ) : (
        <div className="px-5 space-y-2">
          <AnimatePresence>
            {filtered.map((inv, i) => {
              const ret = (inv.current_amount || inv.invested_amount) - inv.invested_amount;
              const pct = inv.invested_amount > 0 ? (ret / inv.invested_amount) * 100 : 0;
              return (
                <motion.div key={inv.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                  className="bg-card rounded-xl border border-border p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-sm">{inv.name}</p>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${typeColors[inv.type]}`}>{typeLabels[inv.type]}</span>
                      </div>
                      {inv.institution && <p className="text-xs text-muted-foreground mt-0.5">{inv.institution}</p>}
                    </div>
                    <div className="flex gap-1 ml-2">
                      <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => { setForm({ name: inv.name, type: inv.type, invested_amount: inv.invested_amount?.toString(), current_amount: (inv.current_amount || inv.invested_amount)?.toString(), application_date: inv.application_date || '', institution: inv.institution || '' }); setEditId(inv.id); setOpen(true); }}><Edit2 className="w-3 h-3" /></Button>
                      <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive" onClick={() => deleteMutation.mutate(inv.id)}><Trash2 className="w-3 h-3" /></Button>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <div><p className="text-[10px] text-muted-foreground">Aplicado</p><AmountDisplay amount={inv.invested_amount} size="sm" /></div>
                    <div className="text-right"><p className="text-[10px] text-muted-foreground">Atual</p><AmountDisplay amount={inv.current_amount || inv.invested_amount} size="sm" /></div>
                    <div className="text-right"><p className="text-[10px] text-muted-foreground">Retorno</p>
                      <span className={`text-sm font-bold ${ret >= 0 ? 'text-green-600' : 'text-red-600'}`}>{ret >= 0 ? '+' : ''}{pct.toFixed(1)}%</span>
                    </div>
                  </div>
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