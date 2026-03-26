import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useBanks, useCards, useCategories, useCreateTransaction } from '../hooks/useFinanceData';
import PageHeader from '../components/shared/PageHeader';
import { ArrowDownCircle, ArrowUpCircle, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';
import { v4 } from 'lodash';

export default function AddTransaction() {
  const navigate = useNavigate();
  const { data: banks } = useBanks();
  const { data: cards } = useCards();
  const { data: categories } = useCategories();
  const createTx = useCreateTransaction();

  const [form, setForm] = useState({
    type: 'expense',
    amount: '',
    description: '',
    category_id: '',
    bank_id: '',
    card_id: '',
    payment_method: 'pix',
    date: new Date().toISOString().split('T')[0],
    is_installment: false,
    installment_total: 2,
    is_joint: false,
  });

  const set = (key, val) => setForm(p => ({ ...p, [key]: val }));

  const handleSubmit = async () => {
    if (!form.amount || Number(form.amount) <= 0) {
      toast.error('Informe um valor válido');
      return;
    }

    const groupId = Date.now().toString(36);

    if (form.is_installment && form.installment_total > 1) {
      const perInstallment = Number(form.amount) / form.installment_total;
      const promises = [];
      for (let i = 0; i < form.installment_total; i++) {
        const d = new Date(form.date);
        d.setMonth(d.getMonth() + i);
        promises.push(createTx.mutateAsync({
          ...form,
          amount: Math.round(perInstallment * 100) / 100,
          date: d.toISOString().split('T')[0],
          installment_current: i + 1,
          installment_total: form.installment_total,
          installment_group_id: groupId,
          is_installment: true,
          status: i === 0 ? 'completed' : 'scheduled',
        }));
      }
      await Promise.all(promises);
    } else {
      await createTx.mutateAsync({
        ...form,
        amount: Number(form.amount),
        status: 'completed',
      });
    }

    toast.success('Transação adicionada!');
    navigate('/');
  };

  const filteredCategories = (categories || []).filter(c =>
    c.type === 'both' || c.type === form.type
  );

  return (
    <div className="min-h-screen">
      <PageHeader title="Adicionar" subtitle="Nova transação" />

      <div className="px-5 space-y-5">
        {/* Type toggle */}
        <div className="flex gap-3">
          <button
            onClick={() => set('type', 'expense')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-medium text-sm transition-all ${
              form.type === 'expense'
                ? 'bg-red-500/10 text-red-600 border-2 border-red-500/30'
                : 'bg-card border-2 border-border text-muted-foreground'
            }`}
          >
            <ArrowDownCircle className="w-4 h-4" />
            Despesa
          </button>
          <button
            onClick={() => set('type', 'income')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-medium text-sm transition-all ${
              form.type === 'income'
                ? 'bg-green-500/10 text-green-600 border-2 border-green-500/30'
                : 'bg-card border-2 border-border text-muted-foreground'
            }`}
          >
            <ArrowUpCircle className="w-4 h-4" />
            Receita
          </button>
        </div>

        {/* Amount */}
        <div>
          <Label className="text-xs text-muted-foreground mb-1.5">Valor (R$)</Label>
          <Input
            type="number"
            placeholder="0,00"
            value={form.amount}
            onChange={e => set('amount', e.target.value)}
            className="h-14 text-2xl font-bold text-center rounded-xl"
          />
        </div>

        {/* Description */}
        <div>
          <Label className="text-xs text-muted-foreground mb-1.5">Descrição</Label>
          <Input
            placeholder="Ex: Supermercado"
            value={form.description}
            onChange={e => set('description', e.target.value)}
            className="h-11 rounded-xl"
          />
        </div>

        {/* Date */}
        <div>
          <Label className="text-xs text-muted-foreground mb-1.5">Data</Label>
          <Input
            type="date"
            value={form.date}
            onChange={e => set('date', e.target.value)}
            className="h-11 rounded-xl"
          />
        </div>

        {/* Category */}
        {filteredCategories.length > 0 && (
          <div>
            <Label className="text-xs text-muted-foreground mb-1.5">Categoria</Label>
            <Select value={form.category_id} onValueChange={v => set('category_id', v)}>
              <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="Selecionar" /></SelectTrigger>
              <SelectContent>
                {filteredCategories.map(c => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Bank */}
        {banks && banks.length > 0 && (
          <div>
            <Label className="text-xs text-muted-foreground mb-1.5">Banco/Conta</Label>
            <Select value={form.bank_id} onValueChange={v => set('bank_id', v)}>
              <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="Selecionar" /></SelectTrigger>
              <SelectContent>
                {banks.map(b => (
                  <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Payment Method */}
        <div>
          <Label className="text-xs text-muted-foreground mb-1.5">Forma de pagamento</Label>
          <Select value={form.payment_method} onValueChange={v => set('payment_method', v)}>
            <SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="pix">PIX</SelectItem>
              <SelectItem value="debit">Débito</SelectItem>
              <SelectItem value="credit">Crédito</SelectItem>
              <SelectItem value="cash">Dinheiro</SelectItem>
              <SelectItem value="transfer">Transferência</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Card selection for credit */}
        <AnimatePresence>
          {form.payment_method === 'credit' && cards && cards.length > 0 && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
              <Label className="text-xs text-muted-foreground mb-1.5">Cartão</Label>
              <Select value={form.card_id} onValueChange={v => set('card_id', v)}>
                <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="Selecionar cartão" /></SelectTrigger>
                <SelectContent>
                  {cards.map(c => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Installments */}
        <div className="flex items-center justify-between bg-card p-3 rounded-xl border border-border">
          <Label className="text-sm">Parcelado?</Label>
          <Switch checked={form.is_installment} onCheckedChange={v => set('is_installment', v)} />
        </div>

        <AnimatePresence>
          {form.is_installment && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
              <Label className="text-xs text-muted-foreground mb-1.5">Número de parcelas</Label>
              <Input
                type="number"
                min={2}
                max={48}
                value={form.installment_total}
                onChange={e => set('installment_total', Number(e.target.value))}
                className="h-11 rounded-xl"
              />
              {form.amount && form.installment_total > 1 && (
                <p className="text-xs text-muted-foreground mt-1">
                  {form.installment_total}x de R$ {(Number(form.amount) / form.installment_total).toFixed(2)}
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Joint toggle */}
        <div className="flex items-center justify-between bg-card p-3 rounded-xl border border-border">
          <Label className="text-sm">Conta conjunta?</Label>
          <Switch checked={form.is_joint} onCheckedChange={v => set('is_joint', v)} />
        </div>

        <Button
          onClick={handleSubmit}
          disabled={createTx.isPending}
          className="w-full h-12 rounded-xl text-base font-semibold"
        >
          {createTx.isPending ? 'Salvando...' : 'Salvar transação'}
        </Button>
        <div className="h-4" />
      </div>
    </div>
  );
}