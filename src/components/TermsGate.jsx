import React from 'react';
import { useUserSettings } from '../hooks/useFinanceData';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import TermsAcceptance from '../pages/TermsAcceptance';

export default function TermsGate({ children }) {
  const { data: settings, isLoading } = useUserSettings();
  const queryClient = useQueryClient();

  const acceptMutation = useMutation({
    mutationFn: async () => {
      if (settings?.id) {
        await base44.entities.UserSettings.update(settings.id, {
          terms_accepted: true,
          terms_accepted_date: new Date().toISOString(),
        });
      } else {
        await base44.entities.UserSettings.create({
          terms_accepted: true,
          terms_accepted_date: new Date().toISOString(),
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userSettings'] });
    },
  });

  if (isLoading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!settings?.terms_accepted) {
    return <TermsAcceptance onAccept={() => acceptMutation.mutate()} />;
  }

  return <>{children}</>;
}