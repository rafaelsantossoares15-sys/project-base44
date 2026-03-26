import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, CreditCard, Home } from 'lucide-react';
import AmountDisplay from '../shared/AmountDisplay';
import { Link } from 'react-router-dom';

const statusMap = {
  pending: { label: 'Pendente', color: 'bg-yellow-100 text-yellow-600' },
  to_pay: { label: 'A pagar', color: 'bg-blue-100 text-blue-600' },
  paid: { label: 'Pago', color: 'bg-green-100 text-green-600' },
  overdue: { label: 'Atrasado', color: 'bg-red-100 text-red-600' },
  partial: { label: 'Parcial', color: 'bg-orange-100 text-orange-600' },
  scheduled: { label: 'Programado', color: 'bg-purple-100 text-purple-600' },
};

export default function UpcomingBills({ expenses, transactions, cards, hidden }) {
  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  // House expenses for current month
  const houseItems = (expenses || [])
    .filter(e => e.status !== 'paid' && (!e.month || e.month === currentMonth))
    .map(e => ({ ...e, _type: 'house' }));

  // Pending/scheduled transactions (installments)
  const txItems = (transactions || [])
    .filter(t => t.status === 'scheduled' && t.type === 'expense')
    .map(t => ({ ...t, _type: 'transaction', name: t.description || 'Parcela', due_day: new Date(t.date).getDate() }));

  // Card bills
  const cardItems = (cards || [])
    .filter(c => (c.used_limit || 0) > 0)
    .map(c => ({ id: `card-${c.id}`, name: `Fatura ${c.name}`, amount: c.used_limit, due_day: c.due_day, status: 'to_pay', _type: 'card' }));

  const all = [...houseItems, ...txItems, ...cardItems]
    .sort((a, b) => (a.due_day || 0) - (b.due_day || 0))
    .slice(0, 8);

  if (all.length === 0) return null;

  return (
    <div className="px-5 mt-6">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-base font-semibold">Próximas contas</h3>
        <Link to="/house" className="text-xs text-primary font-medium">Ver todas</Link>
      </div>
      <div className="space-y-2">
        {all.map((item, i) => {
          const st = statusMap[item.status] || statusMap.pending;
          const Icon = item._type === 'house' ? Home : item._type === 'card' ? CreditCard : Calendar;
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-center justify-between p-3 bg-card rounded-xl border border-border"
            >
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${item._type === 'house' ? 'bg-blue-100' : item._type === 'card' ? 'bg-purple-100' : 'bg-muted'}`}>
                  <Icon className={`w-4 h-4 ${item._type === 'house' ? 'text-blue-600' : item._type === 'card' ? 'text-purple-600' : 'text-muted-foreground'}`} />
                </div>
                <div>
                  <p className="text-sm font-medium">{item.name}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-muted-foreground">Dia {item.due_day}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${st.color}`}>{st.label}</span>
                  </div>
                </div>
              </div>
              <AmountDisplay amount={item.amount} hidden={hidden} size="sm" />
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}