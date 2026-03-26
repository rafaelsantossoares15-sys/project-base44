import React from 'react';
import PageHeader from '../components/shared/PageHeader';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function TermsPage() {
  return (
    <div className="min-h-screen">
      <PageHeader
        title="Termos e Privacidade"
        right={<Link to="/profile"><Button size="icon" variant="ghost" className="rounded-full"><ArrowLeft className="w-5 h-5" /></Button></Link>}
      />
      <div className="px-5">
        <Tabs defaultValue="privacy">
          <TabsList className="w-full bg-muted rounded-xl">
            <TabsTrigger value="privacy" className="flex-1 text-xs rounded-lg">Privacidade</TabsTrigger>
            <TabsTrigger value="terms" className="flex-1 text-xs rounded-lg">Termos</TabsTrigger>
            <TabsTrigger value="contact" className="flex-1 text-xs rounded-lg">Contato</TabsTrigger>
          </TabsList>
          <TabsContent value="privacy">
            <div className="bg-card rounded-xl border border-border p-5 mt-3 text-sm text-muted-foreground space-y-3">
              <h3 className="font-semibold text-foreground text-base">Política de Privacidade</h3>
              <p className="text-xs">Última atualização: 25 de março de 2026, 15:30 (horário de Brasília)</p>
              <p>O Easy Finance respeita sua privacidade e está comprometido com a proteção dos seus dados pessoais, em conformidade com a LGPD.</p>
              <h4 className="font-medium text-foreground">Dados coletados:</h4>
              <ul className="list-disc pl-4 space-y-1"><li>Nome e e-mail</li><li>Dados financeiros inseridos</li><li>Dados técnicos</li></ul>
              <h4 className="font-medium text-foreground">Uso:</h4>
              <ul className="list-disc pl-4 space-y-1"><li>Funcionamento do app</li><li>Relatórios</li><li>Segurança</li></ul>
              <h4 className="font-medium text-foreground">Compartilhamento:</h4>
              <p>Apenas quando autorizado ou exigido por lei</p>
              <h4 className="font-medium text-foreground">Direitos:</h4>
              <p>Acesso, correção e exclusão dos seus dados pessoais</p>
            </div>
          </TabsContent>
          <TabsContent value="terms">
            <div className="bg-card rounded-xl border border-border p-5 mt-3 text-sm text-muted-foreground space-y-3">
              <h3 className="font-semibold text-foreground text-base">Termos de Uso</h3>
              <p className="text-xs">Última atualização: 25 de março de 2026, 15:30</p>
              <h4 className="font-medium text-foreground">Uso:</h4>
              <p>Gestão financeira pessoal e de casais</p>
              <h4 className="font-medium text-foreground">Responsabilidade:</h4>
              <p>O usuário é responsável pelos dados inseridos no aplicativo.</p>
              <h4 className="font-medium text-foreground">Limitações:</h4>
              <p>Não garantimos resultados financeiros. O app é uma ferramenta de organização e não constitui consultoria financeira.</p>
            </div>
          </TabsContent>
          <TabsContent value="contact">
            <div className="bg-card rounded-xl border border-border p-5 mt-3 text-sm text-muted-foreground space-y-3">
              <h3 className="font-semibold text-foreground text-base">Contato</h3>
              <p>Email: suporte@easyfinance.app</p>
              <p>Resposta: até 48h úteis</p>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}