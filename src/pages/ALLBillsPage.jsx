import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useHouseExpenses, useTransactions, useCards, useCategories } from '../hooks/useFinanceData';
import PageHeader from '../components/shared/PageHeader';
import AmountDisplay from '../components/shared/AmountDisplay';
import { ArrowLeft, Filter, Check, Calendar, CreditCard, Home, Edit2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

const statusMap = {
  pending: { label: 'Pendente', color: 'bg-yellow-100 text-yellow-700' },
  to_pay: { label: 'A pagar', color: 'bg-blue-100 text-blue-700' },
  paid: { label: 'Pago', color: 'bg-green-100 text-green-700' },
  overdue: { label: 'Atrasado', color: 'bg-red-100 text-red-700' },
  partial: { label: 'Parcial', color: 'bg-orange-100 text-orange-700' },
  scheduled: { label: 'Programado', color: 'bg-purple-100 text-purple-700' },
};

export default function AllBillsPage() {
  const { data: houseExpenses } = useHouseExpenses();
  const { data: transactions } = useTransactions();
  const { data: cards } = useCards();
  const { data: categories } = useCategories();
  const [filter, setFilter] = useState('current');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const queryClient = useQueryClient();

  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  const markPaidMutation = useMutation({
    mutationFn: ({ id, type }) => {
      if (type === 'house') return base44.entities.HouseExpense.update(id, { status: 'paid' });
      return base44.entities.Transaction.update(id, { status: 'completed' });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['houseExpenses'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      toast.success('Marcado como pago!');
    },
  });

  // Build unified bill list
  const buildBills = () => {
    let bills = [];

    // House expenses
    (houseExpenses || []).forEach(e => {
      if (filter === 'upcoming' && e.status === 'paid') return;
      if (filter === 'current' && e.month && e.month !== currentMonth) return;
      bills.push({
        id: e.id, _type: 'house', name: e.name, amount: e.amount,
        due_day: e.due_day, status: e.status, responsible: e.responsible,
        category_id: e.category_id, month: e.month,
        sortKey: e.due_day || 31,
      });
    });

    // Scheduled transactions (installments)
    (transactions || []).forEach(t => {
      if (t.type !== 'expense') return;
      if (filter === 'current') {
        if (!t.date || !t.date.startsWith(currentMonth)) return;
      }
      if (filter === 'upcoming') {
        if (t.status === 'completed') return;
      }
      if (t.is_installment && t.status === 'scheduled') {
        bills.push({
          id: t.id, _type: 'transaction', name: t.description || 'Parcela',
          amount: t.amount, status: t.status, category_id: t.category_id,
          due_day: t.date ? new Date(t.date).getDate() : 31,
          installment_current: t.installment_current,
          installment_total: t.installment_total,
          sortKey: t.date || '9999',
        });
      }
    });

    // Card bills
    if (filter !== 'upcoming') {
      (cards || []).forEach(c => {
        if ((c.used_limit || 0) > 0) {
          bills.push({
            id: `card-${c.id}`, _type: 'card', name: `Fatura ${c.name}`,
            amount: c.used_limit, status: 'to_pay',
            due_day: c.due_day, sortKey: c.due_day || 31,
          });
        }
      });
    }

    // Category filter
    if (categoryFilter !== 'all') {
      bills = bills.filter(b => b.category_id === categoryFilter);
    }

    return bills.sort((a, b) => String(a.sortKey).localeCompare(String(b.sortKey)));
  };

  const bills = buildBills();
  const totalPending = bills.filter(b => b.status !== 'paid' && b.status !== 'completed').reduce((s, b) => s + (b.amount || 0), 0);

  return (
    <div className="min-h-screen">
      <PageHeader
        title="Todas as Contas"
        subtitle={`${bills.length} contas`}
        right={<Link to="/"><Button size="icon" variant="ghost" className="rounded-full"><ArrowLeft className="w-5 h-5" /></Button></Link>}
      />

      {/* Filters */}
      <div className="px-5 space-y-3 mb-4">
        <div className="flex gap-2">
          {[
            { v: 'upcoming', l: 'Próximas' },
            { v: 'current', l: 'Este mês' },
            { v: 'all', l: 'Todas' },
          ].map(f => (
            <button key={f.v} onClick={() => setFilter(f.v)}
              className={`flex-1 py-2 rounded-xl text-xs font-medium border-2 transition-all ${filter === f.v ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-card text-muted-foreground'}`}>
              {f.l}
            </button>
          ))}
        </div>
        {categories && categories.length > 0 && (
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="h-9 rounded-xl text-xs">
              <Filter className="w-3 h-3 mr-2" /><SelectValue placeholder="Categoria" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as categorias</SelectItem>
              {categories.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
            </SelectContent>
          </Select>
        )}
      </div>

      {/* Summary */}
      {bills.length > 0 && (
        <div className="px-5 mb-4">
          <div className="bg-card rounded-xl border border-border p-3 flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Total pendente</span>
            <AmountDisplay amount={totalPending} size="md" className="text-destructive" />
          </div>
        </div>
      )}

      <div className="px-5 space-y-2">
        <AnimatePresence>
          {bills.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground text-sm">Nenhuma conta encontrada</div>
          ) : bills.map((bill, i) => {
            const st = statusMap[bill.status] || statusMap.pending;
            const Icon = bill._type === 'house' ? Home : bill._type === 'card' ? CreditCard : Calendar;
            const cat = categories?.find(c => c.id === bill.category_id);
            return (
              <motion.div key={bill.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.02 }}
                className="bg-card rounded-xl border border-border p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className={`w-9 h-9 rounded-lg flex-shrink-0 flex items-center justify-center ${bill._type === 'house' ? 'bg-blue-100' : bill._type === 'card' ? 'bg-purple-100' : 'bg-muted'}`}>
                      <Icon className={`w-4 h-4 ${bill._type === 'house' ? 'text-blue-600' : bill._type === 'card' ? 'text-purple-600' : 'text-muted-foreground'}`} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">{bill.name}</p>
                      <div className="flex items-center gap-2 flex-wrap mt-0.5">
                        {bill.due_day && <span className="text-xs text-muted-foreground">Dia {bill.due_day}</span>}
                        {cat && <span className="text-xs text-muted-foreground">· {cat.name}</span>}
                        {bill.installment_current && (
                          <span className="text-xs text-muted-foreground">· Parcela {bill.installment_current}/{bill.installment_total}</span>
                        )}
                        <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${st.color}`}>{st.label}</span>
                      </div>
                    </div>
                  </div>
                  <AmountDisplay amount={bill.amount} size="sm" className="ml-2 flex-shrink-0" />
                </div>
                {bill.status !== 'paid' && bill.status !== 'completed' && bill._type !== 'card' && (
                  <div className="mt-2 pt-2 border-t border-border">
                    <Button size="sm" variant="outline" className="h-7 text-xs rounded-lg"
                      onClick={() => markPaidMutation.mutate({ id: bill.id, type: bill._type })}>
                      <Check className="w-3 h-3 mr-1" /> Marcar como pago
                    </Button>
                  </div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
      <div className="h-8" />
    </div>
  );
}