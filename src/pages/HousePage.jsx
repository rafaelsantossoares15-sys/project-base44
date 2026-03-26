import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useHouseExpenses, useUserSettings } from '../hooks/useFinanceData';
import PageHeader from '../components/shared/PageHeader';
import EmptyState from '../components/shared/EmptyState';
import { Home, Plus, Edit2, Trash2, Check, UserPlus, Users, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import AmountDisplay from '../components/shared/AmountDisplay';

const statusMap = {
  pending: { label: 'Pendente', color: 'bg-yellow-100 text-yellow-700' },
  to_pay: { label: 'A pagar', color: 'bg-blue-100 text-blue-700' },
  paid: { label: 'Pago', color: 'bg-green-100 text-green-700' },
  overdue: { label: 'Atrasado', color: 'bg-red-100 text-red-700' },
  partial: { label: 'Parcial', color: 'bg-orange-100 text-orange-700' },
  scheduled: { label: 'Programado', color: 'bg-purple-100 text-purple-700' },
};

const defaultForm = {
  name: '', amount: '', due_day: '', responsible: 'me', status: 'pending',
  is_recurring: true, expense_type: 'fixed', month: '',
  split_percent_a: 50, split_percent_b: 50, custom_split: false,
};

export default function HousePage() {
  const { data: expenses } = useHouseExpenses();
  const { data: settings } = useUserSettings();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(defaultForm);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const queryClient = useQueryClient();

  const hasPartner = !!settings?.partner_email;

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const resetForm = () => { setForm(defaultForm); setEditingId(null); };

  const handleSplitA = (val) => {
    const a = Math.min(100, Math.max(0, Number(val)));
    set('split_percent_a', a);
    set('split_percent_b', 100 - a);
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const data = {
        ...form,
        amount: Number(form.amount),
        due_day: Number(form.due_day),
        split_percent_a: Number(form.split_percent_a),
        split_percent_b: Number(form.split_percent_b),
      };
      if (editingId) {
        await base44.entities.HouseExpense.update(editingId, data);
        // If recurring and editing, optionally update future months - here we just update this record
      } else {
        if (data.is_recurring) {
          // Create for current + next 11 months
          const now = new Date();
          const promises = [];
          for (let i = 0; i < 12; i++) {
            const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
            const monthStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            promises.push(base44.entities.HouseExpense.create({
              ...data,
              month: monthStr,
              status: i === 0 ? data.status : 'scheduled',
            }));
          }
          await Promise.all(promises);
        } else {
          await base44.entities.HouseExpense.create(data);
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['houseExpenses'] });
      setOpen(false);
      resetForm();
      toast.success(editingId ? 'Atualizado!' : 'Despesa adicionada!');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.HouseExpense.delete(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['houseExpenses'] }); toast.success('Removido!'); },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => base44.entities.HouseExpense.update(id, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['houseExpenses'] }),
  });

  const inviteMutation = useMutation({
    mutationFn: async () => {
      await base44.users.inviteUser(inviteEmail, 'user');
      if (settings?.id) {
        await base44.entities.UserSettings.update(settings.id, { partner_email: inviteEmail });
      } else {
        await base44.entities.UserSettings.create({ partner_email: inviteEmail });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userSettings'] });
      setInviteOpen(false);
      setInviteEmail('');
      toast.success('Convite enviado!');
    },
  });

  const startEdit = (exp) => {
    setForm({
      name: exp.name, amount: exp.amount?.toString() || '', due_day: exp.due_day?.toString() || '',
      responsible: exp.responsible || 'me', status: exp.status || 'pending',
      is_recurring: exp.is_recurring ?? true, expense_type: exp.expense_type || 'fixed',
      month: exp.month || '', split_percent_a: exp.split_percent_a ?? 50,
      split_percent_b: exp.split_percent_b ?? 50, custom_split: exp.custom_split ?? false,
    });
    setEditingId(exp.id);
    setOpen(true);
  };

  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const currentExpenses = (expenses || []).filter(e => !e.month || e.month === currentMonth);
  const totalPending = currentExpenses.filter(e => e.status !== 'paid').reduce((s, e) => s + (e.amount || 0), 0);

  const responsibleLabel = (exp) => {
    if (exp.responsible === 'split') {
      if (hasPartner) return `${exp.split_percent_a ?? 50}% / ${exp.split_percent_b ?? 50}%`;
      return 'Dividido';
    }
    if (exp.responsible === 'user_a') return hasPartner ? settings.partner_email?.split('@')[0] : 'Pessoa A';
    if (exp.responsible === 'user_b') return 'Eu';
    return 'Eu';
  };

  return (
    <div className="min-h-screen">
      <PageHeader
        title="Casa"
        subtitle="Despesas da casa"
        right={
          <div className="flex gap-2">
            {!hasPartner && (
              <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
                <DialogTrigger asChild>
                  <Button size="icon" variant="outline" className="rounded-full w-10 h-10">
                    <UserPlus className="w-5 h-5" />
                  </Button>
                </DialogTrigger>
                <DialogContent className="rounded-2xl">
                  <DialogHeader><DialogTitle>Convidar parceiro(a)</DialogTitle></DialogHeader>
                  <p className="text-sm text-muted-foreground">Convide seu parceiro(a) para compartilhar despesas da casa.</p>
                  <div className="space-y-4 mt-2">
                    <div>
                      <Label className="text-xs">E-mail do parceiro(a)</Label>
                      <Input
                        type="email"
                        value={inviteEmail}
                        onChange={e => setInviteEmail(e.target.value)}
                        placeholder="parceiro@email.com"
                        className="h-11 rounded-xl mt-1"
                      />
                    </div>
                    <Button
                      onClick={() => inviteMutation.mutate()}
                      disabled={inviteMutation.isPending || !inviteEmail}
                      className="w-full h-11 rounded-xl"
                    >
                      <UserPlus className="w-4 h-4 mr-2" />
                      {inviteMutation.isPending ? 'Enviando...' : 'Enviar convite'}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            )}
            {hasPartner && (
              <div className="flex items-center gap-1 bg-green-100 text-green-700 px-3 py-1.5 rounded-full text-xs font-medium">
                <Users className="w-3 h-3" /> Parceiro conectado
              </div>
            )}
            <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) resetForm(); }}>
              <DialogTrigger asChild>
                <Button size="icon" variant="outline" className="rounded-full w-10 h-10">
                  <Plus className="w-5 h-5" />
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md rounded-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>{editingId ? 'Editar' : 'Nova'} despesa da casa</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-2">
                  <div>
                    <Label className="text-xs">Nome</Label>
                    <Input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Ex: Aluguel" className="h-11 rounded-xl mt-1" />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs">Valor (R$)</Label>
                      <Input type="number" value={form.amount} onChange={e => set('amount', e.target.value)} className="h-11 rounded-xl mt-1" />
                    </div>
                    <div>
                      <Label className="text-xs">Dia vencimento</Label>
                      <Input type="number" min={1} max={31} value={form.due_day} onChange={e => set('due_day', e.target.value)} className="h-11 rounded-xl mt-1" />
                    </div>
                  </div>

                  {/* Tipo: fixa ou variável */}
                  <div>
                    <Label className="text-xs">Tipo de despesa</Label>
                    <div className="flex gap-2 mt-1">
                      <button
                        onClick={() => set('expense_type', 'fixed')}
                        className={`flex-1 py-2.5 rounded-xl text-sm font-medium border-2 transition-all ${form.expense_type === 'fixed' ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-card text-muted-foreground'}`}
                      >
                        Fixa
                      </button>
                      <button
                        onClick={() => set('expense_type', 'variable')}
                        className={`flex-1 py-2.5 rounded-xl text-sm font-medium border-2 transition-all ${form.expense_type === 'variable' ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-card text-muted-foreground'}`}
                      >
                        Variável
                      </button>
                    </div>
                  </div>

                  {/* Recorrente */}
                  {!editingId && (
                    <div className="flex items-center justify-between bg-muted/50 p-3 rounded-xl">
                      <div className="flex items-center gap-2">
                        <RefreshCw className="w-4 h-4 text-muted-foreground" />
                        <div>
                          <Label className="text-sm">Repetir próximos meses</Label>
                          <p className="text-xs text-muted-foreground">Criar para os próximos 12 meses</p>
                        </div>
                      </div>
                      <Switch checked={form.is_recurring} onCheckedChange={v => set('is_recurring', v)} />
                    </div>
                  )}

                  {/* Responsável */}
                  <div>
                    <Label className="text-xs">Responsável</Label>
                    <Select value={form.responsible} onValueChange={v => set('responsible', v)}>
                      <SelectTrigger className="h-11 rounded-xl mt-1"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="me">Eu</SelectItem>
                        {hasPartner && <SelectItem value="user_a">{settings?.partner_email?.split('@')[0] || 'Parceiro(a)'}</SelectItem>}
                        <SelectItem value="split">Dividido</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Split customizado - só quando dividido e tem parceiro */}
                  {form.responsible === 'split' && (
                    <div className="bg-muted/50 rounded-xl p-3 space-y-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => { set('custom_split', false); set('split_percent_a', 50); set('split_percent_b', 50); }}
                          className={`flex-1 py-2 rounded-lg text-xs font-medium border transition-all ${!form.custom_split ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-card text-muted-foreground'}`}
                        >
                          50% / 50%
                        </button>
                        <button
                          onClick={() => set('custom_split', true)}
                          className={`flex-1 py-2 rounded-lg text-xs font-medium border transition-all ${form.custom_split ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-card text-muted-foreground'}`}
                        >
                          Personalizar
                        </button>
                      </div>
                      {form.custom_split && (
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <Label className="text-xs">Eu (%)</Label>
                            <Input type="number" min={0} max={100} value={form.split_percent_b}
                              onChange={e => { const v = Math.min(100, Math.max(0, Number(e.target.value))); set('split_percent_b', v); set('split_percent_a', 100 - v); }}
                              className="h-9 rounded-lg mt-1 text-sm" />
                          </div>
                          <div>
                            <Label className="text-xs">{hasPartner ? settings?.partner_email?.split('@')[0] : 'Parceiro(a)'} (%)</Label>
                            <Input type="number" min={0} max={100} value={form.split_percent_a}
                              onChange={e => handleSplitA(e.target.value)}
                              className="h-9 rounded-lg mt-1 text-sm" />
                          </div>
                        </div>
                      )}
                      {form.amount && (
                        <p className="text-xs text-muted-foreground text-center">
                          Eu: R$ {(Number(form.amount) * form.split_percent_b / 100).toFixed(2)} · {hasPartner ? settings?.partner_email?.split('@')[0] : 'Parceiro(a)'}: R$ {(Number(form.amount) * form.split_percent_a / 100).toFixed(2)}
                        </p>
                      )}
                    </div>
                  )}

                  <div>
                    <Label className="text-xs">Status</Label>
                    <Select value={form.status} onValueChange={v => set('status', v)}>
                      <SelectTrigger className="h-11 rounded-xl mt-1"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {Object.entries(statusMap).map(([k, v]) => (
                          <SelectItem key={k} value={k}>{v.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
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

      {/* Partner invite banner */}
      {!hasPartner && (
        <div className="px-5 mb-4">
          <button onClick={() => setInviteOpen(true)} className="w-full bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-200 rounded-xl p-4 flex items-center gap-3 text-left">
            <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center flex-shrink-0">
              <UserPlus className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-purple-800">Convidar parceiro(a)</p>
              <p className="text-xs text-purple-600">Compartilhe as despesas da casa juntos</p>
            </div>
          </button>
        </div>
      )}

      {/* Summary */}
      {currentExpenses.length > 0 && (
        <div className="px-5 mb-4">
          <div className="bg-card rounded-xl border border-border p-4 flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Total pendente</span>
            <AmountDisplay amount={totalPending} size="md" className="text-destructive" />
          </div>
        </div>
      )}

      {currentExpenses.length === 0 ? (
        <EmptyState
          icon={Home}
          title="Nenhuma despesa da casa"
          description="Cadastre despesas fixas como aluguel, luz, água e mais."
        />
      ) : (
        <div className="px-5 space-y-2">
          <AnimatePresence>
            {currentExpenses.map((exp, i) => {
              const st = statusMap[exp.status] || statusMap.pending;
              return (
                <motion.div
                  key={exp.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  transition={{ delay: i * 0.03 }}
                  className="bg-card rounded-xl border border-border p-4"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-medium text-sm">{exp.name}</h4>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${st.color}`}>{st.label}</span>
                        {exp.expense_type === 'variable' && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-orange-100 text-orange-700">Variável</span>
                        )}
                        {exp.is_recurring && (
                          <RefreshCw className="w-3 h-3 text-muted-foreground" />
                        )}
                      </div>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-xs text-muted-foreground">Dia {exp.due_day}</span>
                        <span className="text-xs text-muted-foreground">{responsibleLabel(exp)}</span>
                      </div>
                    </div>
                    <AmountDisplay amount={exp.amount} size="sm" />
                  </div>
                  <div className="flex items-center gap-2 mt-3">
                    {exp.status !== 'paid' && (
                      <Button size="sm" variant="outline" className="h-7 text-xs rounded-lg" onClick={() => statusMutation.mutate({ id: exp.id, status: 'paid' })}>
                        <Check className="w-3 h-3 mr-1" /> Pagar
                      </Button>
                    )}
                    <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => startEdit(exp)}>
                      <Edit2 className="w-3 h-3" />
                    </Button>
                    <Button size="sm" variant="ghost" className="h-7 text-xs text-destructive" onClick={() => deleteMutation.mutate(exp.id)}>
                      <Trash2 className="w-3 h-3" />
                    </Button>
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