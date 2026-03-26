import React from 'react';
import PageHeader from '../components/shared/PageHeader';
import { ArrowLeft, Bell, CreditCard, Receipt, Target, TrendingDown, Info, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useNotifications } from '../hooks/useFinanceData';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import EmptyState from '../components/shared/EmptyState';

const typeConfig = {
  bill_due: { Icon: Receipt, bg: 'bg-orange-100', text: 'text-orange-600' },
  card_limit: { Icon: CreditCard, bg: 'bg-red-100', text: 'text-red-600' },
  negative_projection: { Icon: TrendingDown, bg: 'bg-red-100', text: 'text-red-600' },
  goal: { Icon: Target, bg: 'bg-purple-100', text: 'text-purple-600' },
  installment: { Icon: Receipt, bg: 'bg-blue-100', text: 'text-blue-600' },
  info: { Icon: Info, bg: 'bg-gray-100', text: 'text-gray-600' },
};

export default function NotificationsPage() {
  const { data: notifications } = useNotifications();
  const queryClient = useQueryClient();

  const markReadMutation = useMutation({
    mutationFn: (id) => base44.entities.Notification.update(id, { is_read: true }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const markAllReadMutation = useMutation({
    mutationFn: async () => {
      const unread = (notifications || []).filter(n => !n.is_read);
      await Promise.all(unread.map(n => base44.entities.Notification.update(n.id, { is_read: true })));
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const unread = (notifications || []).filter(n => !n.is_read);

  return (
    <div className="min-h-screen">
      <PageHeader
        title="Notificações"
        right={
          <div className="flex gap-2">
            <Link to="/"><Button size="icon" variant="ghost" className="rounded-full"><ArrowLeft className="w-5 h-5" /></Button></Link>
            {unread.length > 0 && (
              <Button size="sm" variant="outline" className="rounded-full text-xs h-8" onClick={() => markAllReadMutation.mutate()}>
                <Check className="w-3 h-3 mr-1" /> Marcar todas
              </Button>
            )}
          </div>
        }
      />

      {(!notifications || notifications.length === 0) ? (
        <EmptyState icon={Bell} title="Sem notificações" description="Você está em dia com tudo!" />
      ) : (
        <div className="px-5 space-y-2">
          <AnimatePresence>
            {notifications.map((n, i) => {
              const cfg = typeConfig[n.type] || typeConfig.info;
              const Icon = cfg.Icon;
              return (
                <motion.div key={n.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                  className={`bg-card rounded-xl border p-3.5 flex items-start gap-3 ${!n.is_read ? 'border-primary/30 bg-primary/5' : 'border-border'}`}>
                  <div className={`w-9 h-9 rounded-lg flex-shrink-0 flex items-center justify-center ${cfg.bg}`}>
                    <Icon className={`w-4 h-4 ${cfg.text}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium ${!n.is_read ? 'text-foreground' : 'text-muted-foreground'}`}>{n.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{n.message}</p>
                    {n.created_date && (
                      <p className="text-[10px] text-muted-foreground mt-1">
                        {formatDistanceToNow(new Date(n.created_date), { addSuffix: true, locale: ptBR })}
                      </p>
                    )}
                  </div>
                  {!n.is_read && (
                    <button onClick={() => markReadMutation.mutate(n.id)} className="flex-shrink-0">
                      <div className="w-2 h-2 bg-primary rounded-full" />
                    </button>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
      <div className="h-8" />
    </div>
  );
}