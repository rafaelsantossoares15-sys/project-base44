import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

export function useBanks() {
  return useQuery({ queryKey: ['banks'], queryFn: () => base44.entities.Bank.list(), initialData: [] });
}

export function useCards() {
  return useQuery({ queryKey: ['cards'], queryFn: () => base44.entities.Card.list(), initialData: [] });
}

export function useCategories() {
  return useQuery({ queryKey: ['categories'], queryFn: () => base44.entities.Category.list(), initialData: [] });
}

export function useTransactions(sort = '-date') {
  return useQuery({ queryKey: ['transactions'], queryFn: () => base44.entities.Transaction.list(sort), initialData: [] });
}

export function useHouseExpenses() {
  return useQuery({ queryKey: ['houseExpenses'], queryFn: () => base44.entities.HouseExpense.list('-created_date'), initialData: [] });
}

export function useInvestments() {
  return useQuery({ queryKey: ['investments'], queryFn: () => base44.entities.Investment.list('-application_date'), initialData: [] });
}

export function useGoals() {
  return useQuery({ queryKey: ['goals'], queryFn: () => base44.entities.Goal.list(), initialData: [] });
}

export function useNotifications() {
  return useQuery({ queryKey: ['notifications'], queryFn: () => base44.entities.Notification.list('-created_date', 50), initialData: [] });
}

export function useUserSettings() {
  return useQuery({
    queryKey: ['userSettings'],
    queryFn: async () => {
      const list = await base44.entities.UserSettings.list();
      return list[0] || null;
    },
  });
}

export function useCreateTransaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data) => {
      const result = await base44.entities.Transaction.create(data);
      if (data.bank_id && data.type === 'expense' && data.payment_method !== 'credit') {
        const banks = await base44.entities.Bank.list();
        const bank = banks.find(b => b.id === data.bank_id);
        if (bank) await base44.entities.Bank.update(bank.id, { balance: (bank.balance || 0) - data.amount });
      } else if (data.bank_id && data.type === 'income') {
        const banks = await base44.entities.Bank.list();
        const bank = banks.find(b => b.id === data.bank_id);
        if (bank) await base44.entities.Bank.update(bank.id, { balance: (bank.balance || 0) + data.amount });
      }
      if (data.card_id && data.payment_method === 'credit') {
        const cards = await base44.entities.Card.list();
        const card = cards.find(c => c.id === data.card_id);
        if (card) await base44.entities.Card.update(card.id, { used_limit: (card.used_limit || 0) + data.amount });
      }
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['banks'] });
      queryClient.invalidateQueries({ queryKey: ['cards'] });
    },
  });
}

export function useFinanceSummary(transactions, banks, investments) {
  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const lastMonth = (() => { const d = new Date(now.getFullYear(), now.getMonth() - 1, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; })();

  const monthTransactions = (transactions || []).filter(t => t.date && t.date.startsWith(currentMonth));
  const lastMonthTransactions = (transactions || []).filter(t => t.date && t.date.startsWith(lastMonth));

  const totalIncome = monthTransactions.filter(t => t.type === 'income').reduce((s, t) => s + (t.amount || 0), 0);
  const totalExpense = monthTransactions.filter(t => t.type === 'expense').reduce((s, t) => s + (t.amount || 0), 0);
  const lastMonthExpense = lastMonthTransactions.filter(t => t.type === 'expense').reduce((s, t) => s + (t.amount || 0), 0);
  const totalBalance = (banks || []).reduce((s, b) => s + (b.balance || 0), 0);
  const totalInvested = (investments || []).reduce((s, i) => s + (i.current_amount || i.invested_amount || 0), 0);
  const result = totalIncome - totalExpense;
  const expenseChangePercent = lastMonthExpense > 0 ? ((totalExpense - lastMonthExpense) / lastMonthExpense) * 100 : 0;

  // Insights
  const insights = [];
  if (result > 0) insights.push({ type: 'positive', text: `Você está no positivo este mês (+R$ ${result.toLocaleString('pt-BR', { minimumFractionDigits: 2 })})` });
  else if (result < 0) insights.push({ type: 'negative', text: `Saldo negativo este mês (R$ ${result.toLocaleString('pt-BR', { minimumFractionDigits: 2 })})` });
  if (expenseChangePercent > 15) insights.push({ type: 'warning', text: `Seus gastos aumentaram ${expenseChangePercent.toFixed(0)}% em relação ao mês passado` });
  else if (expenseChangePercent < -10) insights.push({ type: 'positive', text: `Ótimo! Seus gastos caíram ${Math.abs(expenseChangePercent).toFixed(0)}% em relação ao mês passado` });
  const scheduledFuture = (transactions || []).filter(t => t.status === 'scheduled' && t.type === 'expense');
  const futureTotal = scheduledFuture.reduce((s, t) => s + (t.amount || 0), 0);
  if (futureTotal > 0) insights.push({ type: 'warning', text: `Atenção: R$ ${futureTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} em despesas futuras programadas` });

  return { totalIncome, totalExpense, totalBalance, totalInvested, monthTransactions, currentMonth, result, expenseChangePercent, insights };
}