import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, TrendingDown, AlertTriangle, ChevronLeft, ChevronRight } from 'lucide-react';

const iconMap = {
  positive: { Icon: TrendingUp, bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-200' },
  negative: { Icon: TrendingDown, bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-200' },
  warning: { Icon: AlertTriangle, bg: 'bg-yellow-100', text: 'text-yellow-700', border: 'border-yellow-200' },
};

export default function InsightsCard({ insights }) {
  const [idx, setIdx] = useState(0);
  if (!insights || insights.length === 0) return null;
  const insight = insights[idx];
  const { Icon, bg, text, border } = iconMap[insight.type] || iconMap.positive;

  return (
    <div className="px-5 mt-4">
      <AnimatePresence mode="wait">
        <motion.div key={idx}
          initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
          className={`flex items-center gap-3 p-3.5 rounded-xl border ${bg} ${border}`}>
          <div className={`w-8 h-8 rounded-lg ${bg} flex items-center justify-center flex-shrink-0`}>
            <Icon className={`w-4 h-4 ${text}`} />
          </div>
          <p className={`text-sm font-medium flex-1 ${text}`}>{insight.text}</p>
          {insights.length > 1 && (
            <div className="flex gap-1">
              <button onClick={() => setIdx(i => (i - 1 + insights.length) % insights.length)} className={`${text} opacity-60 hover:opacity-100`}><ChevronLeft className="w-4 h-4" /></button>
              <span className={`text-xs ${text} opacity-60`}>{idx + 1}/{insights.length}</span>
              <button onClick={() => setIdx(i => (i + 1) % insights.length)} className={`${text} opacity-60 hover:opacity-100`}><ChevronRight className="w-4 h-4" /></button>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}