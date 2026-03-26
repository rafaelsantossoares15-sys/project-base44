import React from 'react';
import { motion } from 'framer-motion';
import { Eye, EyeOff, TrendingUp, TrendingDown } from 'lucide-react';
import AmountDisplay from '../shared/AmountDisplay';

export default function BalanceCard({ totalBalance, totalIncome, totalExpense, hidden, onToggleHide }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-5 rounded-2xl bg-gradient-to-br from-primary to-primary/80 p-5 text-primary-foreground shadow-xl shadow-primary/20"
    >
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm font-medium opacity-80">Saldo total</span>
        <button onClick={onToggleHide} className="p-1 rounded-full hover:bg-white/10 transition-colors">
          {hidden ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
      <AmountDisplay
        amount={totalBalance}
        hidden={hidden}
        className="text-primary-foreground"
        size="xl"
      />
      <div className="flex items-center gap-6 mt-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center">
            <TrendingUp className="w-3.5 h-3.5" />
          </div>
          <div>
            <p className="text-[10px] opacity-70">Receitas</p>
            <AmountDisplay amount={totalIncome} hidden={hidden} size="sm" className="text-primary-foreground" />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center">
            <TrendingDown className="w-3.5 h-3.5" />
          </div>
          <div>
            <p className="text-[10px] opacity-70">Despesas</p>
            <AmountDisplay amount={totalExpense} hidden={hidden} size="sm" className="text-primary-foreground" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}