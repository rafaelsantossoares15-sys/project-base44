import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PageHeader from '../components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send, Sparkles, ArrowLeft, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useTransactions, useBanks, useCards, useHouseExpenses } from '../hooks/useFinanceData';
import { Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';

export default function AIAssistant() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);
  const { data: transactions } = useTransactions();
  const { data: banks } = useBanks();
  const { data: cards } = useCards();
  const { data: houseExpenses } = useHouseExpenses();

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const buildContext = () => {
    const now = new Date();
    const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const monthTx = (transactions || []).filter(t => t.date && t.date.startsWith(month));
    const totalIncome = monthTx.filter(t => t.type === 'income').reduce((s, t) => s + (t.amount || 0), 0);
    const totalExpense = monthTx.filter(t => t.type === 'expense').reduce((s, t) => s + (t.amount || 0), 0);
    const totalBalance = (banks || []).reduce((s, b) => s + (b.balance || 0), 0);

    return `Dados financeiros do usuário:
- Saldo total nos bancos: R$ ${totalBalance.toFixed(2)}
- Receitas do mês: R$ ${totalIncome.toFixed(2)}
- Despesas do mês: R$ ${totalExpense.toFixed(2)}
- Resultado: R$ ${(totalIncome - totalExpense).toFixed(2)}
- Número de bancos: ${(banks || []).length}
- Número de cartões: ${(cards || []).length}
- Despesas fixas: ${(houseExpenses || []).length}
- Total de transações: ${(transactions || []).length}`;
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    const context = buildContext();
    const res = await base44.integrations.Core.InvokeLLM({
      prompt: `Você é um assistente financeiro do app Easy Finance. Responda APENAS sobre finanças pessoais.
Analise o comportamento, sugira melhorias e alerte sobre riscos.
Seja direto e útil. Responda em português.

${context}

Pergunta do usuário: ${userMsg}`,
    });

    setMessages(prev => [...prev, { role: 'assistant', content: res }]);
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <PageHeader
        title="IA Financeira"
        subtitle="Seu assistente inteligente"
        right={
          <Link to="/profile"><Button size="icon" variant="ghost" className="rounded-full"><ArrowLeft className="w-5 h-5" /></Button></Link>
        }
      />

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 pb-4 space-y-4" style={{ maxHeight: 'calc(100vh - 220px)' }}>
        {messages.length === 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
              <Sparkles className="w-7 h-7 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-1">Assistente Financeiro IA</h3>
            <p className="text-sm text-muted-foreground max-w-xs">Pergunte sobre suas finanças, peça análises e receba sugestões personalizadas.</p>
            <div className="flex flex-wrap gap-2 mt-6 justify-center">
              {['Como estão minhas finanças?', 'Onde posso economizar?', 'Análise meus gastos'].map(s => (
                <button key={s} onClick={() => { setInput(s); }} className="text-xs bg-muted px-3 py-2 rounded-full hover:bg-primary/10 transition-colors">
                  {s}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        <AnimatePresence>
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                msg.role === 'user'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-card border border-border'
              }`}>
                {msg.role === 'user' ? (
                  <p className="text-sm">{msg.content}</p>
                ) : (
                  <div className="text-sm prose prose-sm max-w-none">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
            <div className="bg-card border border-border rounded-2xl px-4 py-3 flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-primary" />
              <span className="text-sm text-muted-foreground">Analisando...</span>
            </div>
          </motion.div>
        )}
      </div>

      <div className="px-5 pb-24 pt-2">
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
            placeholder="Pergunte sobre suas finanças..."
            className="h-11 rounded-xl flex-1"
          />
          <Button size="icon" onClick={handleSend} disabled={loading || !input.trim()} className="h-11 w-11 rounded-xl">
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}