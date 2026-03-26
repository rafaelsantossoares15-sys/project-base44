import React, { useState } from 'react';
import { motion } from 'framer-motion';
import PageHeader from '../components/shared/PageHeader';
import { ArrowLeft, Crown, Sparkles, BarChart3, Ban, Check, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { useUserSettings } from '../hooks/useFinanceData';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

const features = [
  { icon: Ban, title: 'Sem anúncios', desc: 'Experiência limpa e sem interrupções' },
  { icon: Sparkles, title: 'IA Avançada', desc: 'Análises profundas e recomendações personalizadas' },
  { icon: BarChart3, title: 'Relatórios completos', desc: 'DRE detalhado, projeções e exportação' },
];

export default function PremiumPage() {
  const { data: settings } = useUserSettings();
  const queryClient = useQueryClient();

  const activateMutation = useMutation({
    mutationFn: async () => {
      if (settings?.id) {
        await base44.entities.UserSettings.update(settings.id, { is_premium: true });
      } else {
        await base44.entities.UserSettings.create({ is_premium: true });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userSettings'] });
      toast.success('Premium ativado com sucesso! 🎉');
    },
  });

  const isPremium = settings?.is_premium;

  return (
    <div className="min-h-screen">
      <PageHeader
        title="Premium"
        right={<Link to="/profile"><Button size="icon" variant="ghost" className="rounded-full"><ArrowLeft className="w-5 h-5" /></Button></Link>}
      />

      <div className="px-5">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl p-6 text-white text-center shadow-lg mb-6">
          <Crown className="w-12 h-12 mx-auto mb-3" />
          <h2 className="text-xl font-bold mb-1">Easy Finance Premium</h2>
          <p className="text-sm opacity-90">Desbloqueie todo o potencial do app</p>
          {isPremium && (
            <div className="mt-3 bg-white/20 rounded-xl px-4 py-2 text-sm font-semibold">
              ✓ Você já é Premium!
            </div>
          )}
        </motion.div>

        <div className="space-y-3">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                className="bg-card rounded-xl border border-border p-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-sm">{f.title}</p>
                  <p className="text-xs text-muted-foreground">{f.desc}</p>
                </div>
                {isPremium && <Check className="w-4 h-4 text-green-500" />}
              </motion.div>
            );
          })}
        </div>

        <div className="mt-8 text-center">
          {!isPremium && (
            <p className="text-2xl font-bold mb-1">R$ 9,90<span className="text-sm font-normal text-muted-foreground">/mês</span></p>
          )}
          <Button
            className="w-full h-12 rounded-xl text-base font-semibold mt-3"
            onClick={() => activateMutation.mutate()}
            disabled={activateMutation.isPending || isPremium}
          >
            {activateMutation.isPending ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Ativando...</>
            ) : isPremium ? (
              <><Check className="w-4 h-4 mr-2" /> Premium ativo</>
            ) : (
              <><Crown className="w-4 h-4 mr-2" /> Ativar Premium</>
            )}
          </Button>
          {!isPremium && <p className="text-xs text-muted-foreground mt-2">Cancele a qualquer momento</p>}
        </div>
      </div>
    </div>
  );
}