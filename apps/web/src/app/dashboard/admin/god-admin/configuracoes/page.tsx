'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
// import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Settings, Save, Database, Mail, Shield, Globe } from 'lucide-react';
import { toast } from 'sonner';
import { MartialArtsLayout } from '@/components/layouts/MartialArtsLayout';

interface SystemConfig {
  siteName: string;
  siteDescription: string;
  contactEmail: string;
  supportEmail: string;
  maintenanceMode: boolean;
  allowRegistration: boolean;
  requireEmailVerification: boolean;
  maxFileUploadSize: number;
  sessionTimeout: number;
  backupFrequency: string;
}

export default function ConfiguracoesPage() {
  const [config, setConfig] = useState<SystemConfig>({
    siteName: 'Meu Dojo',
    siteDescription: 'Sistema de gestão para artes marciais',
    contactEmail: 'contato@meudojo.com',
    supportEmail: 'suporte@meudojo.com',
    maintenanceMode: false,
    allowRegistration: true,
    requireEmailVerification: true,
    maxFileUploadSize: 10,
    sessionTimeout: 30,
    backupFrequency: 'daily'
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadConfig = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;

        const response = await fetch('http://localhost:3333/admin/system-config', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (response.ok) {
          const data = await response.json();
          setConfig(data.config);
        }
      } catch (error) {
        console.error('Erro ao carregar configurações:', error);
      }
    };

    loadConfig();
  }, []);

  const handleSave = async () => {
    try {
      setSaving(true);
      const token = localStorage.getItem('token');
      
      if (!token) {
        toast.error('Token de autenticação não encontrado');
        return;
      }

      const response = await fetch('http://localhost:3333/admin/system-config', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(config)
      });

      if (response.ok) {
        const data = await response.json();
        setConfig(data.config);
        toast.success('Configurações salvas com sucesso!');
      } else {
        const errorData = await response.json();
        toast.error(errorData.message || 'Erro ao salvar configurações');
      }
    } catch (err) {
      console.error('Erro ao salvar configurações:', err);
      toast.error('Erro ao salvar configurações');
    } finally {
      setSaving(false);
    }
  };

  const handleConfigChange = (key: keyof SystemConfig, value: any) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  return (
    <MartialArtsLayout>
      <div className="container mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Settings className="h-8 w-8 text-blue-500" />
            <div>
              <h1 className="text-3xl font-bold">Configurações Globais</h1>
              <p className="text-muted-foreground">Gerencie as configurações do sistema</p>
            </div>
          </div>
          <Button onClick={handleSave} disabled={saving}>
            <Save className="mr-2 h-4 w-4" />
            {saving ? 'Salvando...' : 'Salvar Alterações'}
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Configurações Gerais */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Globe className="h-5 w-5" />
                <span>Configurações Gerais</span>
              </CardTitle>
              <CardDescription>
                Configurações básicas do sistema
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="siteName">Nome do Site</Label>
                <Input
                  id="siteName"
                  value={config.siteName}
                  onChange={(e) => handleConfigChange('siteName', e.target.value)}
                  placeholder="Nome do seu site"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="siteDescription">Descrição do Site</Label>
                <Textarea
                  id="siteDescription"
                  value={config.siteDescription}
                  onChange={(e) => handleConfigChange('siteDescription', e.target.value)}
                  placeholder="Descrição do seu site"
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contactEmail">Email de Contato</Label>
                <Input
                  id="contactEmail"
                  type="email"
                  value={config.contactEmail}
                  onChange={(e) => handleConfigChange('contactEmail', e.target.value)}
                  placeholder="contato@exemplo.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="supportEmail">Email de Suporte</Label>
                <Input
                  id="supportEmail"
                  type="email"
                  value={config.supportEmail}
                  onChange={(e) => handleConfigChange('supportEmail', e.target.value)}
                  placeholder="suporte@exemplo.com"
                />
              </div>
            </CardContent>
          </Card>

          {/* Configurações de Segurança */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="h-5 w-5" />
                <span>Segurança e Acesso</span>
              </CardTitle>
              <CardDescription>
                Configurações de segurança e controle de acesso
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Modo de Manutenção</Label>
                  <p className="text-sm text-muted-foreground">
                    Ativar para bloquear acesso ao sistema
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={config.maintenanceMode}
                  onChange={(e) => handleConfigChange('maintenanceMode', e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300"
                />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Permitir Registro</Label>
                  <p className="text-sm text-muted-foreground">
                    Permitir que novos usuários se registrem
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={config.allowRegistration}
                  onChange={(e) => handleConfigChange('allowRegistration', e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300"
                />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Verificação de Email</Label>
                  <p className="text-sm text-muted-foreground">
                    Exigir verificação de email no registro
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={config.requireEmailVerification}
                  onChange={(e) => handleConfigChange('requireEmailVerification', e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300"
                />
              </div>
              <Separator />
              <div className="space-y-2">
                <Label htmlFor="sessionTimeout">Timeout de Sessão (minutos)</Label>
                <Input
                  id="sessionTimeout"
                  type="number"
                  value={config.sessionTimeout}
                  onChange={(e) => handleConfigChange('sessionTimeout', parseInt(e.target.value) || 30)}
                  min="5"
                  max="1440"
                />
              </div>
            </CardContent>
          </Card>

          {/* Configurações de Sistema */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Database className="h-5 w-5" />
                <span>Sistema</span>
              </CardTitle>
              <CardDescription>
                Configurações técnicas do sistema
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="maxFileUploadSize">Tamanho Máximo de Upload (MB)</Label>
                <Input
                  id="maxFileUploadSize"
                  type="number"
                  value={config.maxFileUploadSize}
                  onChange={(e) => handleConfigChange('maxFileUploadSize', parseInt(e.target.value) || 10)}
                  min="1"
                  max="100"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="backupFrequency">Frequência de Backup</Label>
                <select
                  id="backupFrequency"
                  value={config.backupFrequency}
                  onChange={(e) => handleConfigChange('backupFrequency', e.target.value)}
                  className="w-full px-3 py-2 border border-input bg-background rounded-md text-sm"
                >
                  <option value="hourly">A cada hora</option>
                  <option value="daily">Diariamente</option>
                  <option value="weekly">Semanalmente</option>
                  <option value="monthly">Mensalmente</option>
                </select>
              </div>
            </CardContent>
          </Card>

          {/* Informações do Sistema */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Mail className="h-5 w-5" />
                <span>Informações do Sistema</span>
              </CardTitle>
              <CardDescription>
                Informações técnicas e estatísticas
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Versão</Label>
                  <p className="text-sm text-muted-foreground">v1.0.0</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Ambiente</Label>
                  <p className="text-sm text-muted-foreground">Desenvolvimento</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Último Backup</Label>
                  <p className="text-sm text-muted-foreground">Hoje às 03:00</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Uptime</Label>
                  <p className="text-sm text-muted-foreground">2 dias, 14h</p>
                </div>
              </div>
              <Separator />
              <div className="space-y-2">
                <Label className="text-sm font-medium">Status dos Serviços</Label>
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span>Banco de Dados</span>
                    <span className="text-green-600">✓ Online</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span>Email</span>
                    <span className="text-green-600">✓ Online</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span>Storage</span>
                    <span className="text-green-600">✓ Online</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </MartialArtsLayout>
  );
}