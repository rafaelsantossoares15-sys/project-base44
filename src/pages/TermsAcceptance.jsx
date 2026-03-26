import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Shield, FileText } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function TermsAcceptance({ onAccept }) {
  const [accepted, setAccepted] = useState(false);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-3xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Shield className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-2xl font-bold">Easy Finance</h1>
          <p className="text-muted-foreground mt-1">Gestão financeira inteligente</p>
        </div>

        <div className="bg-card rounded-2xl border border-border overflow-hidden">
          <Tabs defaultValue="privacy" className="w-full">
            <TabsList className="w-full rounded-none border-b bg-muted/50">
              <TabsTrigger value="privacy" className="flex-1 text-xs">Privacidade</TabsTrigger>
              <TabsTrigger value="terms" className="flex-1 text-xs">Termos</TabsTrigger>
            </TabsList>
            <TabsContent value="privacy" className="m-0">
              <ScrollArea className="h-64 p-4">
                <div className="text-sm text-muted-foreground space-y-3">
                  <h3 className="font-semibold text-foreground">Política de Privacidade – Easy Finance</h3>
                  <p className="text-xs">Última atualização: 25 de março de 2026, 15:30 (horário de Brasília)</p>
                  <p>O Easy Finance respeita sua privacidade e está comprometido com a proteção dos seus dados pessoais, em conformidade com a LGPD.</p>
                  <h4 className="font-medium text-foreground">Dados coletados:</h4>
                  <ul className="list-disc pl-4 space-y-1">
                    <li>Nome e e-mail</li>
                    <li>Dados financeiros inseridos</li>
                    <li>Dados técnicos</li>
                  </ul>
                  <h4 className="font-medium text-foreground">Uso:</h4>
                  <ul className="list-disc pl-4 space-y-1">
                    <li>Funcionamento do app</li>
                    <li>Relatórios</li>
                    <li>Segurança</li>
                  </ul>
                  <h4 className="font-medium text-foreground">Compartilhamento:</h4>
                  <p>Apenas quando autorizado ou exigido por lei</p>
                  <h4 className="font-medium text-foreground">Direitos:</h4>
                  <p>Acesso, correção e exclusão</p>
                  <h4 className="font-medium text-foreground">Contato:</h4>
                  <p>suporte@easyfinance.app</p>
                </div>
              </ScrollArea>
            </TabsContent>
            <TabsContent value="terms" className="m-0">
              <ScrollArea className="h-64 p-4">
                <div className="text-sm text-muted-foreground space-y-3">
                  <h3 className="font-semibold text-foreground">Termos de Uso – Easy Finance</h3>
                  <p className="text-xs">Última atualização: 25 de março de 2026, 15:30</p>
                  <h4 className="font-medium text-foreground">Uso:</h4>
                  <p>Gestão financeira pessoal e de casais</p>
                  <h4 className="font-medium text-foreground">Responsabilidade:</h4>
                  <p>O usuário é responsável pelos dados inseridos no aplicativo.</p>
                  <h4 className="font-medium text-foreground">Limitações:</h4>
                  <p>Não garantimos resultados financeiros. O app é uma ferramenta de organização e não constitui consultoria financeira.</p>
                  <h4 className="font-medium text-foreground">Contato:</h4>
                  <p>suporte@easyfinance.app – Resposta em até 48h úteis</p>
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </div>

        <div className="flex items-center gap-3 mt-6">
          <Checkbox
            id="accept"
            checked={accepted}
            onCheckedChange={setAccepted}
          />
          <label htmlFor="accept" className="text-sm text-foreground cursor-pointer">
            Li e aceito os Termos de Uso e a Política de Privacidade
          </label>
        </div>

        <Button
          onClick={onAccept}
          disabled={!accepted}
          className="w-full mt-4 h-12 rounded-xl text-base font-semibold"
        >
          Continuar
        </Button>
      </motion.div>
    </div>
  );
}