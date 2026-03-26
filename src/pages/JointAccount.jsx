import React from 'react';
import { useTransactions, useBanks, useUserSettings } from '../hooks/useFinanceData';
import PageHeader from '../components/shared/PageHeader';
import EmptyState from '../components/shared/EmptyState';
import AmountDisplay from '../components/shared/AmountDisplay';
import { Users, ArrowLeft, TrendingUp, TrendingDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function JointAccount() {
  const { data: transactions } = useTransactions();
  const { data: settings } = useUserSettings();

  const jointTx = (transactions || []).filter(t => t.is_joint);
  const income = jointTx.filter(t => t.type === 'income').reduce((s, t) => s + (t.amount || 0), 0);
  const expense = jointTx.filter(t => t.type === 'expense').reduce((s, t) => s + (t.amount || 0), 0);
  const balance = income - expense;

  return (
    <div className="min-h-screen">
      <PageHeader
        title="Conta Conjunta"
        subtitle="Finanças do casal"
        right={
          <Link to="/profile"><Button size="icon" variant="ghost" className="rounded-full"><ArrowLeft className="w-5 h-5" /></Button></Link>
        }
      />

      <div className="px-5">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl p-5 text-white shadow-lg">
          <p className="text-sm opacity-80 mb-1">Saldo conjunto</p>
          <AmountDisplay amount={balance} size="xl" className="text-white" />
          <div className="flex gap-6 mt-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              <div><p className="text-[10px] opacity-70">Entradas</p><AmountDisplay amount={income} size="sm" className="text-white" /></div>
            </div>
            <div className="flex items-center gap-2">
              <TrendingDown className="w-4 h-4" />
              <div><p className="text-[10px] opacity-70">Saídas</p><AmountDisplay amount={expense} size="sm" className="text-white" /></div>
            </div>
          </div>
        </motion.div>
      </div>

      {jointTx.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Nenhuma transação conjunta"
          description="Marque transações como 'conta conjunta' ao adicioná-las."
        />
      ) : (
        <div className="px-5 mt-6 space-y-2">
          <h3 className="text-sm font-semibold text-muted-foreground mb-2">Transações conjuntas</h3>
          {jointTx.slice(0, 20).map((t, i) => (
            <motion.div key={t.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              className="bg-card rounded-xl border border-border p-3 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">{t.description || (t.type === 'income' ? 'Receita' : 'Despesa')}</p>
                <p className="text-xs text-muted-foreground">{t.date}</p>
              </div>
              <AmountDisplay
                amount={t.amount}
                size="sm"
                className={t.type === 'income' ? 'text-green-600' : 'text-red-600'}
              />
            </motion.div>
          ))}
        </div>
      )}
      <div className="h-8" />
    </div>
  );
}