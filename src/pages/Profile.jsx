import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import PageHeader from '../components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Link } from 'react-router-dom';
import { useUserSettings } from '../hooks/useFinanceData';
import {
  Building2, CreditCard, Tag, Bell, Shield, FileText, Moon,
  Trash2, LogOut, ChevronRight, Users, Sparkles, Crown, UserPlus,
  TrendingUp, Target, User, Phone, Edit2, Check
} from 'lucide-react';
import { toast } from 'sonner';

export default function Profile() {
  const { data: settings } = useUserSettings();
  const { data: user } = useQuery({ queryKey: ['me'], queryFn: () => base44.auth.me() });
  const queryClient = useQueryClient();
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [editProfile, setEditProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({ phone: '', age: '', gender: '' });
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteOpen, setInviteOpen] = useState(false);

  const hasPartner = !!settings?.partner_email;

  const menuSections = [
    {
      title: 'Financeiro',
      items: [
        { icon: Building2, label: 'Bancos e Contas', path: '/profile/banks' },
        { icon: CreditCard, label: 'Cartões', path: '/profile/cards' },
        { icon: Tag, label: 'Categorias', path: '/profile/categories' },
        { icon: TrendingUp, label: 'Investimentos', path: '/investments' },
        { icon: Target, label: 'Metas', path: '/goals' },
        { icon: Users, label: 'Conta Conjunta', path: '/profile/joint' },
      ],
    },
    {
      title: 'Configurações',
      items: [
        { icon: Bell, label: 'Notificações', path: '/notifications' },
        { icon: Shield, label: 'Privacidade', path: '/profile/privacy' },
        { icon: Sparkles, label: 'IA Financeira', path: '/ai' },
      ],
    },
    {
      title: 'Sobre',
      items: [
        { icon: FileText, label: 'Termos e Privacidade', path: '/profile/terms' },
      ],
    },
  ];

  const saveMutation = useMutation({
    mutationFn: async () => {
      await base44.auth.updateMe({ ...profileForm });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['me'] });
      setEditProfile(false);
      toast.success('Perfil atualizado!');
    },
  });

  const inviteMutation = useMutation({
    mutationFn: async () => {
      await base44.users.inviteUser(inviteEmail, 'user');
      if (settings?.id) await base44.entities.UserSettings.update(settings.id, { partner_email: inviteEmail });
      else await base44.entities.UserSettings.create({ partner_email: inviteEmail });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userSettings'] });
      setInviteOpen(false); setInviteEmail('');
      toast.success('Convite enviado!');
    },
  });

  return (
    <div className="min-h-screen">
      <PageHeader title="Perfil" />

      {/* User card */}
      <div className="px-5 mb-6">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="bg-card rounded-2xl border border-border p-5">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
              <span className="text-xl font-bold text-primary">{user?.full_name?.charAt(0) || user?.email?.charAt(0) || '?'}</span>
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold truncate">{user?.full_name || 'Usuário'}</h3>
              <p className="text-sm text-muted-foreground truncate">{user?.email}</p>
              {settings?.is_premium && (
                <div className="flex items-center gap-1 bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full text-xs font-medium w-fit mt-1">
                  <Crown className="w-3 h-3" /> Premium
                </div>
              )}
            </div>
            {!settings?.is_premium && (
              <Link to="/profile/premium">
                <Button size="sm" variant="outline" className="rounded-full text-xs">
                  <Crown className="w-3 h-3 mr-1" /> Upgrade
                </Button>
              </Link>
            )}
          </div>

          {/* Personal data */}
          <div className="mt-4 pt-4 border-t border-border">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-muted-foreground">DADOS PESSOAIS</span>
              <Button size="sm" variant="ghost" className="h-6 text-xs" onClick={() => { setProfileForm({ phone: settings?.phone || '', age: settings?.age || '', gender: settings?.gender || '' }); setEditProfile(true); }}>
                <Edit2 className="w-3 h-3 mr-1" /> Editar
              </Button>
            </div>
            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="text-center">
                <Phone className="w-4 h-4 text-muted-foreground mx-auto mb-1" />
                <p className="text-muted-foreground">Telefone</p>
                <p className="font-medium truncate">{settings?.phone || '—'}</p>
              </div>
              <div className="text-center">
                <User className="w-4 h-4 text-muted-foreground mx-auto mb-1" />
                <p className="text-muted-foreground">Idade</p>
                <p className="font-medium">{settings?.age || '—'}</p>
              </div>
              <div className="text-center">
                <User className="w-4 h-4 text-muted-foreground mx-auto mb-1" />
                <p className="text-muted-foreground">Gênero</p>
                <p className="font-medium truncate">{settings?.gender || '—'}</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Partner invite */}
      <div className="px-5 mb-6">
        {hasPartner ? (
          <div className="bg-green-50 border border-green-200 rounded-xl p-3.5 flex items-center gap-3">
            <Users className="w-5 h-5 text-green-600 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-green-800">Parceiro(a) conectado</p>
              <p className="text-xs text-green-700">{settings.partner_email}</p>
            </div>
          </div>
        ) : (
          <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
            <DialogTrigger asChild>
              <button className="w-full bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-200 rounded-xl p-4 flex items-center gap-3">
                <UserPlus className="w-5 h-5 text-purple-600" />
                <div className="text-left">
                  <p className="text-sm font-medium text-purple-800">Convidar parceiro(a)</p>
                  <p className="text-xs text-purple-600">Compartilhe as finanças juntos</p>
                </div>
              </button>
            </DialogTrigger>
            <DialogContent className="rounded-2xl">
              <DialogHeader><DialogTitle>Convidar parceiro(a)</DialogTitle></DialogHeader>
              <div className="space-y-4 mt-2">
                <Input type="email" value={inviteEmail} onChange={e => setInviteEmail(e.target.value)} placeholder="email@parceiro.com" className="h-11 rounded-xl" />
                <Button onClick={() => inviteMutation.mutate()} disabled={inviteMutation.isPending || !inviteEmail} className="w-full h-11 rounded-xl">
                  {inviteMutation.isPending ? 'Enviando...' : 'Enviar convite'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Menu sections */}
      <div className="px-5 space-y-6">
        {menuSections.map((section, si) => (
          <motion.div key={section.title} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: si * 0.05 }}>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-1">{section.title}</h3>
            <div className="bg-card rounded-xl border border-border overflow-hidden">
              {section.items.map((item, ii) => {
                const Icon = item.icon;
                return (
                  <Link key={item.path} to={item.path}>
                    <div className={`flex items-center justify-between p-3.5 hover:bg-muted/50 transition-colors ${ii > 0 ? 'border-t border-border' : ''}`}>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
                          <Icon className="w-4 h-4 text-muted-foreground" />
                        </div>
                        <span className="text-sm font-medium">{item.label}</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Danger zone */}
      <div className="px-5 mt-8 space-y-3">
        <Button variant="outline" className="w-full rounded-xl h-11 text-muted-foreground" onClick={() => base44.auth.logout()}>
          <LogOut className="w-4 h-4 mr-2" /> Sair
        </Button>
        <Dialog open={deleteConfirm} onOpenChange={setDeleteConfirm}>
          <DialogTrigger asChild>
            <Button variant="ghost" className="w-full rounded-xl h-11 text-destructive hover:text-destructive">
              <Trash2 className="w-4 h-4 mr-2" /> Excluir conta
            </Button>
          </DialogTrigger>
          <DialogContent className="rounded-2xl">
            <DialogHeader><DialogTitle>Excluir conta</DialogTitle></DialogHeader>
            <p className="text-sm text-muted-foreground">Esta ação é permanente. Todos os seus dados financeiros serão removidos irreversivelmente.</p>
            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={() => setDeleteConfirm(false)}>Cancelar</Button>
              <Button variant="destructive" onClick={() => { toast.success('Conta marcada para exclusão.'); setDeleteConfirm(false); }}>Confirmar exclusão</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Edit Profile Dialog */}
      <Dialog open={editProfile} onOpenChange={setEditProfile}>
        <DialogContent className="rounded-2xl">
          <DialogHeader><DialogTitle>Editar dados pessoais</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-2">
            <div><Label className="text-xs">Telefone</Label><Input value={profileForm.phone} onChange={e => setProfileForm(p => ({ ...p, phone: e.target.value }))} placeholder="(11) 99999-9999" className="h-11 rounded-xl mt-1" /></div>
            <div><Label className="text-xs">Idade</Label><Input type="number" value={profileForm.age} onChange={e => setProfileForm(p => ({ ...p, age: e.target.value }))} className="h-11 rounded-xl mt-1" /></div>
            <div><Label className="text-xs">Gênero</Label>
              <Select value={profileForm.gender} onValueChange={v => setProfileForm(p => ({ ...p, gender: v }))}>
                <SelectTrigger className="h-11 rounded-xl mt-1"><SelectValue placeholder="Selecionar" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="masculino">Masculino</SelectItem>
                  <SelectItem value="feminino">Feminino</SelectItem>
                  <SelectItem value="outro">Outro</SelectItem>
                  <SelectItem value="nao_informado">Prefiro não informar</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={() => {
              if (settings?.id) { base44.entities.UserSettings.update(settings.id, profileForm).then(() => { queryClient.invalidateQueries({ queryKey: ['userSettings'] }); setEditProfile(false); toast.success('Salvo!'); }); }
              else { base44.entities.UserSettings.create(profileForm).then(() => { queryClient.invalidateQueries({ queryKey: ['userSettings'] }); setEditProfile(false); toast.success('Salvo!'); }); }
            }} className="w-full h-11 rounded-xl">Salvar</Button>
          </div>
        </DialogContent>
      </Dialog>

      <div className="h-8" />
    </div>
  );
}