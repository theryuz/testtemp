"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Search,
  Users,
  Building,
  Calendar,
  Crown,
  Plus,
  Edit,
  Eye,
  MoreHorizontal,
  Trash2,
  Bug,
  Database,
  CheckCircle,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { apiService } from "@/lib/api";
import { MartialArtsLayout } from "@/components/layouts/MartialArtsLayout";
import { ViewOrganizationModal } from "@/components/admin/ViewOrganizationModal";
import { EditOrganizationModal } from "@/components/admin/EditOrganizationModal";
import { safeApiCall } from '@/lib/api-interceptor';

interface Organization {
  id: string;
  name: string;
  slug: string;
  domain: string | null;
  shouldAttachUsersByDomain: boolean;
  avatarUrl: string | null;
  status: "ACTIVE" | "INACTIVE";
  createdAt: string;
  updatedAt: string;
  ownerId: string;
  _count: {
    members: number;
    teams: number;
  };
  owner: {
    id: string;
    name: string | null;
    email: string;
  };
}

export default function GodAdminPage() {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [newOrganization, setNewOrganization] = useState({
    name: "",
    slug: "",
    domain: "",
    shouldAttachUsersByDomain: false,
  });
  const [isCreatingTestUsers, setIsCreatingTestUsers] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedOrganizationId, setSelectedOrganizationId] = useState<string | null>(null);
  const [selectedOrganization, setSelectedOrganization] = useState<Organization | null>(null);

  useEffect(() => {
    loadOrganizations();
  }, []);

  const loadOrganizations = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const result = await safeApiCall('http://localhost:3333/admin/organizations');
      
      if (result.success) {
        setOrganizations(result.data?.organizations || []);
      } else {
        setError(result.error || 'Erro ao carregar organizações');
        toast.error(result.error || 'Erro ao carregar organizações');
      }
    } catch (err) {
      console.error("Erro ao carregar organizações:", err);
      setError("Erro inesperado ao carregar organizações");
      toast.error("Erro inesperado ao carregar organizações");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateOrganization = async () => {
    if (!newOrganization.name || !newOrganization.slug) {
      toast.error("Nome e slug são obrigatórios");
      return;
    }

    try {
      setIsCreating(true);
      const token = localStorage.getItem("token");
      
      if (!token) {
        throw new Error("Token de autenticação não encontrado");
      }

      const response = await fetch("http://localhost:3333/admin/organizations", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: newOrganization.name,
          slug: newOrganization.slug,
          domain: newOrganization.domain || null,
          shouldAttachUsersByDomain: newOrganization.shouldAttachUsersByDomain || false,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Erro ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      toast.success("Organização criada com sucesso!");
      setIsCreateModalOpen(false);
      setNewOrganization({
        name: "",
        slug: "",
        domain: "",
        shouldAttachUsersByDomain: false,
      });
      await loadOrganizations();
    } catch (err) {
      console.error("Erro ao criar organização:", err);
      toast.error(err instanceof Error ? err.message : "Falha ao criar organização");
    } finally {
      setIsCreating(false);
    }
  };

  const handleCreateTestUsers = async () => {
    try {
      setIsCreatingTestUsers(true);
      const token = localStorage.getItem('token');
      
      if (!token) {
        throw new Error('Token de autenticação não encontrado');
      }

      const response = await fetch('http://localhost:3333/admin/create-test-users', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Erro ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      
      toast.success('Usuários de teste criados com sucesso!');
      console.log('Credenciais dos usuários de teste:', result.credentials);
      
      // Mostrar as credenciais no toast
      setTimeout(() => {
        toast.info('Credenciais: aluno@teste.com, instrutor@teste.com, admin@teste.com - Senha: 123456');
      }, 1000);
      
    } catch (error) {
      console.error('Erro:', error);
      toast.error(error instanceof Error ? error.message : 'Falha ao criar usuários de teste');
    } finally {
      setIsCreatingTestUsers(false);
    }
  };

  const handleViewOrganization = (organizationId: string) => {
    setSelectedOrganizationId(organizationId);
    setViewModalOpen(true);
  };

  const handleEditOrganization = (organization: Organization) => {
    setSelectedOrganization(organization);
    setEditModalOpen(true);
  };

  const handleCloseViewModal = () => {
    setViewModalOpen(false);
    setSelectedOrganizationId(null);
  };

  const handleCloseEditModal = () => {
    setEditModalOpen(false);
    setSelectedOrganization(null);
  };

  const handleSaveOrganization = () => {
    loadOrganizations();
  };

  const handleDebugUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      
      if (!token) {
        throw new Error('Token de autenticação não encontrado');
      }

      const response = await fetch('http://localhost:3333/admin/debug-users', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Erro ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      console.log('Debug dos usuários:', result);
      
      toast.success('Debug concluído - verifique o console');
      
      // Mostrar informações básicas no toast
      setTimeout(() => {
        const validUsers = result.users.filter((u: any) => u.passwordValid).length;
        const totalUsers = result.users.length;
        toast.info(`Usuários encontrados: ${totalUsers}, Senhas válidas: ${validUsers}`);
      }, 1000);
      
    } catch (error) {
      console.error('Erro no debug:', error);
      toast.error(error instanceof Error ? error.message : 'Erro ao fazer debug');
    }
  };

  const handleMigrateDatabase = async () => {
    try {
      const token = localStorage.getItem('token');
      
      if (!token) {
        throw new Error('Token de autenticação não encontrado');
      }

      toast.info('Executando migração do banco de dados...');

      const response = await fetch('http://localhost:3333/admin/migrate-database', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Erro ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      console.log('Resultado da migração:', result);
      
      toast.success('Migração executada com sucesso!');
      
      // Mostrar informações da migração
      setTimeout(() => {
        const tableCount = result.database?.tables?.length || 0;
        const userCount = result.database?.userCount || 0;
        toast.info(`Tabelas: ${tableCount}, Usuários: ${userCount}`);
      }, 1000);
      
    } catch (error) {
      console.error('Erro na migração:', error);
      toast.error(error instanceof Error ? error.message : 'Erro ao executar migração');
    }
  };

  const handleCheckDatabase = async () => {
    try {
      const token = localStorage.getItem('token');
      
      if (!token) {
        throw new Error('Token de autenticação não encontrado');
      }

      const response = await fetch('http://localhost:3333/admin/debug-users', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Erro ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      console.log('Status do banco:', result);
      
      const testUsersFound = result.totalFound || 0;
      const validPasswords = result.users?.filter((u: any) => u.passwordValid)?.length || 0;
      
      if (testUsersFound > 0) {
        toast.success(`✅ Banco OK: ${testUsersFound} usuários de teste encontrados`);
        setTimeout(() => {
          toast.info(`Senhas válidas: ${validPasswords}/${testUsersFound}`);
        }, 1000);
      } else {
        toast.warning('⚠️ Nenhum usuário de teste encontrado no banco');
      }
      
    } catch (error) {
      console.error('Erro ao verificar banco:', error);
      toast.error(error instanceof Error ? error.message : 'Erro ao verificar banco');
    }
  };


  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .trim();
  };

  const handleNameChange = (name: string) => {
    setNewOrganization((prev) => ({
      ...prev,
      name,
      slug: generateSlug(name),
    }));
  };

  const filteredOrganizations = organizations.filter(
    (org) =>
      org.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      org.slug.toLowerCase().includes(searchTerm.toLowerCase()) ||
      org.owner.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalMembers = organizations.reduce(
    (sum, org) => sum + (org._count?.members || 0),
    0
  );
  const totalTeams = organizations.reduce(
    (sum, org) => sum + (org._count?.teams || 0),
    0
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">
            Carregando organizações...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-red-500 mb-4">{error}</p>
          <Button onClick={loadOrganizations}>Tentar Novamente</Button>
        </div>
      </div>
    );
  }

  return (
    <MartialArtsLayout>
      <div className="container mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-2">
            <Crown className="h-8 w-8 text-yellow-500" />
            <div>
              <h1 className="text-3xl font-bold">Painel God Admin</h1>
              <p className="text-muted-foreground">
                Gerenciamento global de todas as organizações
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Button 
              onClick={handleMigrateDatabase}
              variant="outline"
              className="flex items-center gap-2"
            >
              <Database className="h-4 w-4" />
              Migrar Banco
            </Button>
            
            <Button 
              onClick={handleCheckDatabase}
              variant="outline"
              className="flex items-center gap-2"
            >
              <CheckCircle className="h-4 w-4" />
              Verificar Banco
            </Button>
            
            <Button 
              onClick={handleCreateTestUsers}
              variant="outline"
              disabled={isCreatingTestUsers}
              className="flex items-center gap-2"
            >
              <Users className="h-4 w-4" />
              {isCreatingTestUsers ? 'Criando...' : 'Criar Usuários de Teste'}
            </Button>
            
            <Button 
              onClick={handleDebugUsers}
              variant="outline"
              className="flex items-center gap-2"
            >
              <Bug className="h-4 w-4" />
              Debug Usuários
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total de Organizações
              </CardTitle>
              <Building className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {organizations.length || 0}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total de Membros
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalMembers || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total de Turmas
              </CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalTeams || 0}</div>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Organizações</CardTitle>
                <CardDescription>
                  Gerencie todas as organizações do sistema
                </CardDescription>
              </div>
              <Dialog
                open={isCreateModalOpen}
                onOpenChange={setIsCreateModalOpen}
              >
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Criar Nova Instituição
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle>Criar Nova Instituição</DialogTitle>
                    <DialogDescription>
                      Preencha os dados para criar uma nova instituição no
                      sistema.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="name" className="text-right">
                        Nome
                      </Label>
                      <Input
                        id="name"
                        value={newOrganization.name}
                        onChange={(e) => handleNameChange(e.target.value)}
                        className="col-span-3"
                        placeholder="Nome da instituição"
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="slug" className="text-right">
                        Slug
                      </Label>
                      <Input
                        id="slug"
                        value={newOrganization.slug}
                        onChange={(e) =>
                          setNewOrganization((prev) => ({
                            ...prev,
                            slug: e.target.value,
                          }))
                        }
                        className="col-span-3"
                        placeholder="slug-da-instituicao"
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="domain" className="text-right">
                        Domínio
                      </Label>
                      <Input
                        id="domain"
                        value={newOrganization.domain}
                        onChange={(e) =>
                          setNewOrganization((prev) => ({
                            ...prev,
                            domain: e.target.value,
                          }))
                        }
                        className="col-span-3"
                        placeholder="exemplo.com (opcional)"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsCreateModalOpen(false)}
                    >
                      Cancelar
                    </Button>
                    <Button
                      type="button"
                      onClick={handleCreateOrganization}
                      disabled={isCreating}
                    >
                      {isCreating ? "Criando..." : "Criar Instituição"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-2 mb-4">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nome, slug ou email do proprietário..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1"
              />
            </div>

            {/* Organizations Table */}
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Slug</TableHead>
                    <TableHead>Proprietário</TableHead>
                    <TableHead>Domínio</TableHead>
                    <TableHead>Membros</TableHead>
                    <TableHead>Turmas</TableHead>
                    <TableHead>Criado em</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOrganizations.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8">
                        {searchTerm
                          ? "Nenhuma organização encontrada"
                          : "Nenhuma organização cadastrada"}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredOrganizations.map((org) => (
                      <TableRow key={org.id}>
                        <TableCell className="font-medium">
                          {org.name}
                        </TableCell>
                        <TableCell>
                          <code className="text-sm bg-muted px-2 py-1 rounded">
                            {org.slug}
                          </code>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">
                              {org.owner.name || "Sem nome"}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {org.owner.email}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {org.domain ? (
                            <Badge variant="secondary">{org.domain}</Badge>
                          ) : (
                            <span className="text-muted-foreground">
                              Sem domínio
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {org._count?.members || 0}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {org._count?.teams || 0}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {new Date(org.createdAt).toLocaleDateString("pt-BR")}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              org.status === "ACTIVE"
                                ? "default"
                                : "destructive"
                            }
                          >
                            {org.status === "ACTIVE" ? "Ativa" : "Inativa"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Abrir menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleViewOrganization(org.id)}>
                                <Eye className="mr-2 h-4 w-4" />
                                Visualizar
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleEditOrganization(org)}>
                                <Edit className="mr-2 h-4 w-4" />
                                Editar
                              </DropdownMenuItem>
                              <DropdownMenuItem className="text-red-600">
                                <Trash2 className="mr-2 h-4 w-4" />
                                {org.status === "ACTIVE"
                                  ? "Desativar"
                                  : "Ativar"}
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Modals */}
      <ViewOrganizationModal
        organizationId={selectedOrganizationId}
        isOpen={viewModalOpen}
        onClose={handleCloseViewModal}
        onEdit={handleEditOrganization}
      />

      <EditOrganizationModal
        organization={selectedOrganization}
        isOpen={editModalOpen}
        onClose={handleCloseEditModal}
        onSave={handleSaveOrganization}
      />
    </MartialArtsLayout>
  );
}
