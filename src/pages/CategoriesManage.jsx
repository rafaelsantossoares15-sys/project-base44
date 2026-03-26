import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useCategories } from '../hooks/useFinanceData';
import PageHeader from '../components/shared/PageHeader';
import EmptyState from '../components/shared/EmptyState';
import { Tag, Plus, Edit2, Trash2, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';

const COLORS = [
  { value: 'blue-500', label: 'Azul' },
  { value: 'green-500', label: 'Verde' },
  { value: 'red-500', label: 'Vermelho' },
  { value: 'yellow-500', label: 'Amarelo' },
  { value: 'purple-500', label: 'Roxo' },
  { value: 'pink-500', label: 'Rosa' },
  { value: 'orange-500', label: 'Laranja' },
  { value: 'teal-500', label: 'Teal' },
];

export default function CategoriesManage() {
  const { data: categories } = useCategories();
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ name: '', type: 'both', color: 'blue-500' });
  const queryClient = useQueryClient();
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (editId) await base44.entities.Category.update(editId, form);
      else await base44.entities.Category.create(form);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      setOpen(false);
      setForm({ name: '', type: 'both', color: 'blue-500' });
      setEditId(null);
      toast.success('Salvo!');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Category.delete(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['categories'] }); toast.success('Removido!'); },
  });

  const startEdit = (c) => {
    setForm({ name: c.name, type: c.type || 'both', color: c.color || 'blue-500' });
    setEditId(c.id);
    setOpen(true);
  };

  return (
    <div className="min-h-screen">
      <PageHeader title="Categorias" subtitle="Organize suas finanças" right={
        <div className="flex gap-2">
          <Link to="/profile"><Button size="icon" variant="ghost" className="rounded-full"><ArrowLeft className="w-5 h-5" /></Button></Link>
          <Dialog open={open} onOpenChange={v => { setOpen(v); if (!v) { setEditId(null); setForm({ name: '', type: 'both', color: 'blue-500' }); } }}>
            <DialogTrigger asChild><Button size="icon" variant="outline" className="rounded-full w-10 h-10"><Plus className="w-5 h-5" /></Button></DialogTrigger>
            <DialogContent className="rounded-2xl">
              <DialogHeader><DialogTitle>{editId ? 'Editar' : 'Nova'} categoria</DialogTitle></DialogHeader>
              <div className="space-y-4 mt-2">
                <div><Label className="text-xs">Nome</Label><Input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Ex: Alimentação" className="h-11 rounded-xl mt-1" /></div>
                <div><Label className="text-xs">Tipo</Label>
                  <Select value={form.type} onValueChange={v => set('type', v)}>
                    <SelectTrigger className="h-11 rounded-xl mt-1"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="income">Receita</SelectItem>
                      <SelectItem value="expense">Despesa</SelectItem>
                      <SelectItem value="both">Ambos</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div><Label className="text-xs">Cor</Label>
                  <Select value={form.color} onValueChange={v => set('color', v)}>
                    <SelectTrigger className="h-11 rounded-xl mt-1"><SelectValue /></SelectTrigger>
                    <SelectContent>{COLORS.map(c => (
                      <SelectItem key={c.value} value={c.value}>
                        <div className="flex items-center gap-2"><div className={`w-3 h-3 rounded-full bg-${c.value}`} />{c.label}</div>
                      </SelectItem>
                    ))}</SelectContent>
                  </Select>
                </div>
                <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending} className="w-full h-11 rounded-xl">{saveMutation.isPending ? 'Salvando...' : 'Salvar'}</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      } />
      {!categories || categories.length === 0 ? (
        <EmptyState icon={Tag} title="Nenhuma categoria" description="Crie categorias para organizar suas finanças." />
      ) : (
        <div className="px-5 space-y-2">
          {categories.map((c, i) => (
            <motion.div key={c.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              className="bg-card rounded-xl border border-border p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl bg-${c.color || 'blue-500'}/10 flex items-center justify-center`}>
                  <Tag className={`w-5 h-5 text-${c.color || 'blue-500'}`} />
                </div>
                <div>
                  <p className="font-medium text-sm">{c.name}</p>
                  <p className="text-xs text-muted-foreground">{c.type === 'income' ? 'Receita' : c.type === 'expense' ? 'Despesa' : 'Ambos'}</p>
                </div>
              </div>
              <div className="flex gap-1">
                <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => startEdit(c)}><Edit2 className="w-3.5 h-3.5" /></Button>
                <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => deleteMutation.mutate(c.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}