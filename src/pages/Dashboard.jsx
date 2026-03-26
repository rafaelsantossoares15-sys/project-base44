import React, { useState, useEffect } from 'react';
import { useBanks, useCards, useTransactions, useHouseExpenses, useFinanceSummary, useUserSettings, useInvestments, useNotifications, useGoals } from '../hooks/useFinanceData';
import BalanceCard from '../components/dashboard/BalanceCard';
import BanksList from '../components/dashboard/BanksList';
import CardsList from '../components/dashboard/CardsList';
import UpcomingBills from '../components/dashboard/UpcomingBills';
import MiniChart from '../components/dashboard/MiniChart';
import InsightsCard from '../components/dashboard/InsightsCard';
import EmptyState from '../components/shared/EmptyState';
import { Wallet, Plus, Bell, FileText, Target, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';

export default function Dashboard() {
  const { data: banks } = useBanks();
  const { data: cards } = useCards();
  const { data: transactions } = useTransactions();
  const { data: houseExpenses } = useHouseExpenses();
  const { data: settings } = useUserSettings();
  const { data: investments } = useInvestments();
  const { data: goals } = useGoals();
  const { data: notifications } = useNotifications();
  const [hideBalances, setHideBalances] = useState(false);
  const queryClient = useQueryClient();

  const { totalIncome, totalExpense, totalBalance, totalInvested, insights } = useFinanceSummary(transactions, banks, investments);

  const unreadCount = (notifications || []).filter(n => !n.is_read).length;

  const toggleMutation = useMutation({
    mutationFn: async () => {
      const newVal = !hideBalances;
      setHideBalances(newVal);
      if (settings?.id) await base44.entities.UserSettings.update(settings.id, { hide_balances: newVal });
    },
  });

  useEffect(() => {
    if (settings?.hide_balances) setHideBalances(settings.hide_balances);
  }, [settings]);

  const isEmpty = (!banks || banks.length === 0) && (!transactions || transactions.length === 0);

  // Active goals
  const activeGoals = (goals || []).filter(g => g.status === 'active').slice(0, 2);

  return (
    <div className="min-h-screen">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="px-5 pt-14 pb-2">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Olá 👋</p>
            <h1 className="text-xl font-bold">Easy Finance</h1>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/notifications" className="relative">
              <Button size="icon" variant="ghost" className="rounded-full w-10 h-10">
                <Bell className="w-5 h-5" />
              </Button>
              {unreadCount > 0 && (
                <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>
            <Link to="/add">
              <Button size="icon" variant="outline" className="rounded-full w-10 h-10">
                <Plus className="w-5 h-5" />
              </Button>
            </Link>
          </div>
        </div>
      </motion.div>

      <BalanceCard
        totalBalance={totalBalance}
        totalIncome={totalIncome}
        totalExpense={totalExpense}
        hidden={hideBalances}
        onToggleHide={() => toggleMutation.mutate()}
      />

      {/* Insights */}
      <InsightsCard insights={insights} />

      {isEmpty ? (
        <EmptyState
          icon={Wallet}
          title="Comece sua jornada financeira"
          description="Adicione seus bancos, cartões e transações para ter controle total."
          action={
            <Link to="/add">
              <Button className="rounded-xl"><Plus className="w-4 h-4 mr-2" />Primeira transação</Button>
            </Link>
          }
        />
      ) : (
        <>
          {/* Quick actions */}
          <div className="px-5 mt-4 flex gap-2">
            <Link to="/statement" className="flex-1">
              <div className="bg-card border border-border rounded-xl p-3 flex items-center gap-2">
                <FileText className="w-4 h-4 text-primary" />
                <span className="text-xs font-medium">Extrato</span>
              </div>
            </Link>
            <Link to="/all-bills" className="flex-1">
              <div className="bg-card border border-border rounded-xl p-3 flex items-center gap-2">
                <Bell className="w-4 h-4 text-orange-500" />
                <span className="text-xs font-medium">Contas</span>
              </div>
            </Link>
            <Link to="/goals" className="flex-1">
              <div className="bg-card border border-border rounded-xl p-3 flex items-center gap-2">
                <Target className="w-4 h-4 text-purple-500" />
                <span className="text-xs font-medium">Metas</span>
              </div>
            </Link>
            <Link to="/investments" className="flex-1">
              <div className="bg-card border border-border rounded-xl p-3 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-green-500" />
                <span className="text-xs font-medium">Investimentos</span>
              </div>
            </Link>
          </div>

          <BanksList banks={banks} hidden={hideBalances} />
          <CardsList cards={cards} hidden={hideBalances} />

          {/* Goals preview */}
          {activeGoals.length > 0 && (
            <div className="px-5 mt-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-semibold">Metas</h3>
                <Link to="/goals" className="text-xs text-primary font-medium">Ver todas</Link>
              </div>
              <div className="space-y-2">
                {activeGoals.map(goal => {
                  const pct = goal.target_amount > 0 ? Math.min((goal.current_amount / goal.target_amount) * 100, 100) : 0;
                  return (
                    <div key={goal.id} className="bg-card rounded-xl border border-border p-3">
                      <div className="flex justify-between items-center mb-2">
                        <p className="text-sm font-medium">{goal.name}</p>
                        <span className="text-xs text-muted-foreground">{pct.toFixed(0)}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-muted rounded-full">
                        <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <UpcomingBills expenses={houseExpenses} transactions={transactions} cards={cards} hidden={hideBalances} />
          <MiniChart transactions={transactions} />
          <div className="h-8" />
        </>
      )}
    </div>
  );
}