import React from 'react';
import { AreaChart, Area, ResponsiveContainer, Tooltip } from 'recharts';
import { motion } from 'framer-motion';

export default function MiniChart({ transactions }) {
  const now = new Date();
  const days = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split('T')[0];
    days.push({ date: key, income: 0, expense: 0 });
  }

  (transactions || []).forEach(t => {
    const day = days.find(d => d.date === t.date);
    if (day) {
      if (t.type === 'income') day.income += t.amount || 0;
      else day.expense += t.amount || 0;
    }
  });

  let balance = 0;
  const data = days.map(d => {
    balance += d.income - d.expense;
    return { ...d, balance };
  });

  if (!transactions || transactions.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-5 mt-6"
    >
      <h3 className="text-base font-semibold mb-3">Evolução (30 dias)</h3>
      <div className="bg-card rounded-xl border border-border p-4 h-32">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="balanceGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(221, 83%, 53%)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(221, 83%, 53%)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <Tooltip
              contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: '12px' }}
              formatter={(v) => [`R$ ${v.toFixed(2)}`, 'Saldo']}
              labelFormatter={(l) => new Date(l).toLocaleDateString('pt-BR')}
            />
            <Area type="monotone" dataKey="balance" stroke="hsl(221, 83%, 53%)" fill="url(#balanceGrad)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}