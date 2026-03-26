import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useTransactions, useBanks, useCategories } from '../hooks/useFinanceData';
import PageHeader from '../components/shared/PageHeader';
import EmptyState from '../components/shared/EmptyState';
import { BarChart3, TrendingUp, TrendingDown, DollarSign } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, Legend
} from 'recharts';

const COLORS = ['#3b82f6', '#22c55e', '#ef4444', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

export default function FinancialAnalysis() {
  const { data: transactions } = useTransactions();
  const { data: banks } = useBanks();
  const { data: categories } = useCategories();
  const [period, setPeriod] = useState('monthly');

  if (!transactions || transactions.length === 0) {
    return (
      <div>
        <PageHeader title="Análise" subtitle="Relatórios financeiros" />
        <EmptyState
          icon={BarChart3}
          title="Sem dados ainda"
          description="Adicione transações para ver seus relatórios financeiros."
        />
      </div>
    );
  }

  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  // Group by month
  const monthlyData = {};
  transactions.forEach(t => {
    const month = t.date ? t.date.substring(0, 7) : currentMonth;
    if (!monthlyData[month]) monthlyData[month] = { income: 0, expense: 0 };
    if (t.type === 'income') monthlyData[month].income += t.amount || 0;
    else monthlyData[month].expense += t.amount || 0;
  });

  const sortedMonths = Object.keys(monthlyData).sort();
  const barData = sortedMonths.map(m => ({
    month: m.substring(5),
    Receitas: monthlyData[m].income,
    Despesas: monthlyData[m].expense,
  }));

  // Balance line
  let runBal = 0;
  const lineData = sortedMonths.map(m => {
    runBal += monthlyData[m].income - monthlyData[m].expense;
    return { month: m.substring(5), Saldo: runBal };
  });

  // Category pie
  const catData = {};
  const monthTx = transactions.filter(t => t.date && t.date.startsWith(currentMonth) && t.type === 'expense');
  monthTx.forEach(t => {
    const cat = (categories || []).find(c => c.id === t.category_id);
    const name = cat ? cat.name : 'Sem categoria';
    catData[name] = (catData[name] || 0) + (t.amount || 0);
  });
  const pieData = Object.entries(catData).map(([name, value]) => ({ name, value }));

  // DRE
  const monthIncome = monthlyData[currentMonth]?.income || 0;
  const monthExpense = monthlyData[currentMonth]?.expense || 0;
  const result = monthIncome - monthExpense;

  // Cash flow
  const totalBankBalance = (banks || []).reduce((s, b) => s + (b.balance || 0), 0);

  return (
    <div className="min-h-screen">
      <PageHeader title="Análise" subtitle="Relatórios financeiros" />

      <div className="px-5">
        <Tabs value={period} onValueChange={setPeriod}>
          <TabsList className="w-full bg-muted rounded-xl">
            <TabsTrigger value="monthly" className="flex-1 rounded-lg text-xs">Mensal</TabsTrigger>
            <TabsTrigger value="annual" className="flex-1 rounded-lg text-xs">Anual</TabsTrigger>
            <TabsTrigger value="projected" className="flex-1 rounded-lg text-xs">Projetado</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* DRE */}
      <div className="px-5 mt-5">
        <h3 className="text-sm font-semibold text-muted-foreground mb-3">DRE - Demonstrativo</h3>
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-border">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-green-500" />
              <span className="text-sm">Receitas</span>
            </div>
            <span className="text-sm font-semibold text-green-600">R$ {monthIncome.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
          </div>
          <div className="flex items-center justify-between p-4 border-b border-border">
            <div className="flex items-center gap-2">
              <TrendingDown className="w-4 h-4 text-red-500" />
              <span className="text-sm">Despesas</span>
            </div>
            <span className="text-sm font-semibold text-red-600">R$ {monthExpense.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
          </div>
          <div className="flex items-center justify-between p-4 bg-muted/50">
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold">Resultado</span>
            </div>
            <span className={`text-sm font-bold ${result >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              R$ {result.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      </div>

      {/* Cash Flow */}
      <div className="px-5 mt-5">
        <h3 className="text-sm font-semibold text-muted-foreground mb-3">Fluxo de Caixa</h3>
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-border">
            <span className="text-sm">Entradas</span>
            <span className="text-sm font-semibold text-green-600">R$ {monthIncome.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
          </div>
          <div className="flex items-center justify-between p-4 border-b border-border">
            <span className="text-sm">Saídas</span>
            <span className="text-sm font-semibold text-red-600">R$ {monthExpense.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
          </div>
          <div className="flex items-center justify-between p-4 bg-muted/50">
            <span className="text-sm font-semibold">Saldo</span>
            <span className="text-sm font-bold">R$ {totalBankBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
          </div>
        </div>
      </div>

      {/* Bar chart */}
      <div className="px-5 mt-6">
        <h3 className="text-sm font-semibold text-muted-foreground mb-3">Receitas vs Despesas</h3>
        <div className="bg-card rounded-xl border border-border p-4 h-52">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 32%, 91%)" />
              <XAxis dataKey="month" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: '12px' }} />
              <Bar dataKey="Receitas" fill="#22c55e" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Despesas" fill="#ef4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Line chart */}
      <div className="px-5 mt-6">
        <h3 className="text-sm font-semibold text-muted-foreground mb-3">Evolução do Saldo</h3>
        <div className="bg-card rounded-xl border border-border p-4 h-52">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={lineData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 32%, 91%)" />
              <XAxis dataKey="month" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: '12px' }} />
              <Line type="monotone" dataKey="Saldo" stroke="#3b82f6" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Pie chart */}
      {pieData.length > 0 && (
        <div className="px-5 mt-6">
          <h3 className="text-sm font-semibold text-muted-foreground mb-3">Despesas por Categoria</h3>
          <div className="bg-card rounded-xl border border-border p-4 h-60">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={v => `R$ ${v.toFixed(2)}`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="h-8" />
    </div>
  );
}