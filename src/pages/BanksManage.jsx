import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useBanks } from '../hooks/useFinanceData';
import PageHeader from '../components/shared/PageHeader';
import EmptyState from '../components/shared/EmptyState';
import AmountDisplay from '../components/shared/AmountDisplay';
import { Building2, Plus, Edit2, Trash2, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';

export default function BanksManage() {
  const { data: banks } = useBanks();
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ name: '', balance: '' });
  const queryClient = useQueryClient();

  const saveMutation = useMutation({
    mutationFn: async () => {
      const data = { name: form.name, balance: Number(form.balance) || 0 };
      if (editId) await base44.entities.Bank.update(editId, data);
      else await base44.entities.Bank.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['banks'] });
      setOpen(false);
      setForm({ name: '', balance: '' });
      setEditId(null);
      toast.success('Salvo!');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Bank.delete(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['banks'] }); toast.success('Removido!'); },
  });

  const startEdit = (b) => {
    setForm({ name: b.name, balance: b.balance?.toString() || '0' });
    setEditId(b.id);
    setOpen(true);
  };

  return (
    <div className="min-h-screen">
      <PageHeader
        title="Bancos"
        subtitle="Gerencie suas contas"
        right={
          <div className="flex gap-2">
            <Link to="/profile">
              <Button size="icon" variant="ghost" className="rounded-full"><ArrowLeft className="w-5 h-5" /></Button>
            </Link>
            <Dialog open={open} onOpenChange={v => { setOpen(v); if (!v) { setEditId(null); setForm({ name: '', balance: '' }); } }}>
              <DialogTrigger asChild>
                <Button size="icon" variant="outline" className="rounded-full w-10 h-10"><Plus className="w-5 h-5" /></Button>
              </DialogTrigger>
              <DialogContent className="rounded-2xl">
                <DialogHeader><DialogTitle>{editId ? 'Editar' : 'Novo'} banco</DialogTitle></DialogHeader>
                <div className="space-y-4 mt-2">
                  <div>
                    <Label className="text-xs">Nome</Label>
                    <Input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="Ex: Nubank" className="h-11 rounded-xl mt-1" />
                  </div>
                  <div>
                    <Label className="text-xs">Saldo (R$)</Label>
                    <Input type="number" value={form.balance} onChange={e => setForm(p => ({ ...p, balance: e.target.value }))} className="h-11 rounded-xl mt-1" />
                  </div>
                  <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending} className="w-full h-11 rounded-xl">
                    {saveMutation.isPending ? 'Salvando...' : 'Salvar'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        }
      />
      {!banks || banks.length === 0 ? (
        <EmptyState icon={Building2} title="Nenhum banco" description="Adicione seus bancos para começar." />
      ) : (
        <div className="px-5 space-y-2">
          {banks.map((b, i) => (
            <motion.div key={b.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              className="bg-card rounded-xl border border-border p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-sm">{b.name}</p>
                  <AmountDisplay amount={b.balance} size="sm" className="text-muted-foreground" />
                </div>
              </div>
              <div className="flex gap-1">
                <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => startEdit(b)}><Edit2 className="w-3.5 h-3.5" /></Button>
                <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => deleteMutation.mutate(b.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}