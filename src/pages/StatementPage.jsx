import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useTransactions, useBanks, useCards, useCategories } from '../hooks/useFinanceData';
import PageHeader from '../components/shared/PageHeader';
import AmountDisplay from '../components/shared/AmountDisplay';
import { ArrowLeft, TrendingUp, TrendingDown, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Link } from 'react-router-dom';

const paymentLabels = { debit: 'Débito', credit: 'Crédito', pix: 'PIX', cash: 'Dinheiro', transfer: 'Transferência' };
const statusLabels = { completed: { label: 'Concluído', color: 'text-green-600' }, pending: { label: 'Pendente', color: 'text-yellow-600' }, scheduled: { label: 'Programado', color: 'text-purple-600' } };

export default function StatementPage() {
  const { data: transactions } = useTransactions();
  const { data: banks } = useBanks();
  const { data: cards } = useCards();
  const { data: categories } = useCategories();
  const [bankFilter, setBankFilter] = useState('all');
  const [cardFilter, setCardFilter] = useState('all');
  const [periodFilter, setPeriodFilter] = useState('current');

  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  const filtered = (transactions || []).filter(t => {
    if (bankFilter !== 'all' && t.bank_id !== bankFilter) return false;
    if (cardFilter !== 'all' && t.card_id !== cardFilter) return false;
    if (periodFilter === 'current' && (!t.date || !t.date.startsWith(currentMonth))) return false;
    if (periodFilter === 'upcoming' && t.status !== 'scheduled') return false;
    return true;
  });

  const sorted = [...filtered].sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  // Group by date
  const grouped = {};
  sorted.forEach(t => {
    const key = t.date || 'Sem data';
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(t);
  });

  const totalIn = filtered.filter(t => t.type === 'income').reduce((s, t) => s + (t.amount || 0), 0);
  const totalOut = filtered.filter(t => t.type === 'expense').reduce((s, t) => s + (t.amount || 0), 0);

  const formatDate = (d) => {
    if (!d) return 'Sem data';
    const [y, m, day] = d.split('-');
    return `${day}/${m}/${y}`;
  };

  return (
    <div className="min-h-screen">
      <PageHeader
        title="Extrato"
        subtitle="Todas as movimentações"
        right={<Link to="/"><Button size="icon" variant="ghost" className="rounded-full"><ArrowLeft className="w-5 h-5" /></Button></Link>}
      />

      {/* Filters */}
      <div className="px-5 space-y-2 mb-4">
        <div className="flex gap-2">
          {[{ v: 'current', l: 'Este mês' }, { v: 'all', l: 'Todos' }, { v: 'upcoming', l: 'Futuros' }].map(f => (
            <button key={f.v} onClick={() => setPeriodFilter(f.v)}
              className={`flex-1 py-2 rounded-xl text-xs font-medium border-2 transition-all ${periodFilter === f.v ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-card text-muted-foreground'}`}>
              {f.l}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          {banks && banks.length > 0 && (
            <Select value={bankFilter} onValueChange={setBankFilter}>
              <SelectTrigger className="h-9 rounded-xl text-xs flex-1"><SelectValue placeholder="Banco" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os bancos</SelectItem>
                {banks.map(b => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}
              </SelectContent>
            </Select>
          )}
          {cards && cards.length > 0 && (
            <Select value={cardFilter} onValueChange={setCardFilter}>
              <SelectTrigger className="h-9 rounded-xl text-xs flex-1"><SelectValue placeholder="Cartão" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os cartões</SelectItem>
                {cards.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
              </SelectContent>
            </Select>
          )}
        </div>
      </div>

      {/* Summary */}
      <div className="px-5 mb-4 grid grid-cols-2 gap-2">
        <div className="bg-green-50 border border-green-200 rounded-xl p-3">
          <div className="flex items-center gap-1 mb-1"><TrendingUp className="w-3 h-3 text-green-600" /><span className="text-xs text-green-700">Entradas</span></div>
          <AmountDisplay amount={totalIn} size="sm" className="text-green-700" />
        </div>
        <div className="bg-red-50 border border-red-200 rounded-xl p-3">
          <div className="flex items-center gap-1 mb-1"><TrendingDown className="w-3 h-3 text-red-600" /><span className="text-xs text-red-700">Saídas</span></div>
          <AmountDisplay amount={totalOut} size="sm" className="text-red-700" />
        </div>
      </div>

      <div className="px-5 space-y-4">
        {Object.keys(grouped).length === 0 && (
          <div className="text-center py-12 text-muted-foreground text-sm">Nenhuma transação encontrada</div>
        )}
        {Object.entries(grouped).map(([date, txs]) => (
          <div key={date}>
            <p className="text-xs font-semibold text-muted-foreground mb-2 px-1">{formatDate(date)}</p>
            <div className="space-y-2">
              {txs.map((t, i) => {
                const cat = categories?.find(c => c.id === t.category_id);
                const bank = banks?.find(b => b.id === t.bank_id);
                const card = cards?.find(c => c.id === t.card_id);
                const st = statusLabels[t.status] || statusLabels.completed;
                return (
                  <motion.div key={t.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                    className="bg-card rounded-xl border border-border p-3 flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{t.description || (t.type === 'income' ? 'Receita' : 'Despesa')}</p>
                      <div className="flex items-center gap-2 flex-wrap mt-0.5">
                        {cat && <span className="text-xs text-muted-foreground">{cat.name}</span>}
                        {paymentLabels[t.payment_method] && <span className="text-xs text-muted-foreground">· {paymentLabels[t.payment_method]}</span>}
                        {bank && <span className="text-xs text-muted-foreground">· {bank.name}</span>}
                        {card && <span className="text-xs text-muted-foreground">· {card.name}</span>}
                        {t.is_installment && <span className="text-xs text-muted-foreground">· {t.installment_current}/{t.installment_total}x</span>}
                        <span className={`text-xs font-medium ${st.color}`}>{st.label}</span>
                      </div>
                    </div>
                    <AmountDisplay
                      amount={t.amount}
                      size="sm"
                      className={t.type === 'income' ? 'text-green-600 ml-2' : 'text-foreground ml-2'}
                      showSign
                      prefix="R$"
                    />
                  </motion.div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <div className="h-8" />
    </div>
  );
}