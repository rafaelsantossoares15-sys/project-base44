import React from 'react';
import PageHeader from '../components/shared/PageHeader';
import { ArrowLeft, Eye, Lock, Fingerprint } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useUserSettings } from '../hooks/useFinanceData';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';

export default function PrivacyPage() {
  const { data: settings } = useUserSettings();
  const queryClient = useQueryClient();

  const updateMutation = useMutation({
    mutationFn: async (data) => {
      if (settings?.id) {
        await base44.entities.UserSettings.update(settings.id, data);
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['userSettings'] }),
  });

  const items = [
    { icon: Eye, label: 'Ocultar valores', desc: 'Esconder saldos e valores', key: 'hide_balances', value: settings?.hide_balances || false },
  ];

  return (
    <div className="min-h-screen">
      <PageHeader
        title="Privacidade"
        right={<Link to="/profile"><Button size="icon" variant="ghost" className="rounded-full"><ArrowLeft className="w-5 h-5" /></Button></Link>}
      />
      <div className="px-5 space-y-2">
        {items.map((item, i) => {
          const Icon = item.icon;
          return (
            <motion.div key={item.key} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="bg-card rounded-xl border border-border p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center">
                  <Icon className="w-5 h-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm font-medium">{item.label}</p>
                  <p className="text-xs text-muted-foreground">{item.desc}</p>
                </div>
              </div>
              <Switch checked={item.value} onCheckedChange={v => updateMutation.mutate({ [item.key]: v })} />
            </motion.div>
          );
        })}

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="bg-card rounded-xl border border-border p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center">
            <Lock className="w-5 h-5 text-muted-foreground" />
          </div>
          <div>
            <p className="text-sm font-medium">Criptografia</p>
            <p className="text-xs text-muted-foreground">Seus dados são protegidos com criptografia</p>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="bg-card rounded-xl border border-border p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center">
            <Fingerprint className="w-5 h-5 text-muted-foreground" />
          </div>
          <div>
            <p className="text-sm font-medium">Biometria</p>
            <p className="text-xs text-muted-foreground">Disponível no app móvel nativo</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}