import React from 'react';
import { motion } from 'framer-motion';
import { Building2, ChevronRight } from 'lucide-react';
import AmountDisplay from '../shared/AmountDisplay';
import { Link } from 'react-router-dom';

export default function BanksList({ banks, hidden }) {
  if (!banks || banks.length === 0) return null;

  return (
    <div className="px-5 mt-6">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-base font-semibold">Bancos</h3>
        <Link to="/profile/banks" className="text-xs text-primary font-medium">Ver todos</Link>
      </div>
      <div className="space-y-2">
        {banks.map((bank, i) => (
          <motion.div
            key={bank.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="flex items-center justify-between p-3.5 bg-card rounded-xl border border-border"
          >
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl bg-${bank.color || 'blue-500'}/10 flex items-center justify-center`}>
                <Building2 className={`w-5 h-5 text-${bank.color || 'blue-500'}`} />
              </div>
              <span className="font-medium text-sm">{bank.name}</span>
            </div>
            <AmountDisplay amount={bank.balance} hidden={hidden} size="sm" />
          </motion.div>
        ))}
      </div>
    </div>
  );
}