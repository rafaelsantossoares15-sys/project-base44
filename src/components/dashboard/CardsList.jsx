import React from 'react';
import { motion } from 'framer-motion';
import { CreditCard } from 'lucide-react';
import AmountDisplay from '../shared/AmountDisplay';

export default function CardsList({ cards, hidden }) {
  if (!cards || cards.length === 0) return null;

  return (
    <div className="px-5 mt-6">
      <h3 className="text-base font-semibold mb-3">Cartões</h3>
      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none">
        {cards.map((card, i) => {
          const available = (card.total_limit || 0) - (card.used_limit || 0);
          const usedPct = card.total_limit ? ((card.used_limit || 0) / card.total_limit) * 100 : 0;
          return (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              className="min-w-[200px] p-4 bg-card rounded-xl border border-border flex-shrink-0"
            >
              <div className="flex items-center gap-2 mb-3">
                <CreditCard className="w-4 h-4 text-primary" />
                <span className="text-xs font-medium truncate">{card.name}</span>
              </div>
              <div className="mb-2">
                <p className="text-[10px] text-muted-foreground">Fatura atual</p>
                <AmountDisplay amount={card.used_limit || 0} hidden={hidden} size="md" />
              </div>
              <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all"
                  style={{ width: `${Math.min(usedPct, 100)}%` }}
                />
              </div>
              <p className="text-[10px] text-muted-foreground mt-1">
                {hidden ? '••••' : `R$ ${available.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} disponível`}
              </p>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}