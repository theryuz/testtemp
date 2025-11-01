"use client"

import React, { useState, useEffect } from 'react'
import { DataTable } from '@/components/admin/DataTable'
import { ActionButtons, createCommonActions } from '@/components/admin/ActionButtons'
import { StatusBadge } from '@/components/admin/StatusBadge'
import { EditModal } from '@/components/admin/EditModal'
import { DetailView } from '@/components/admin/DetailView'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
// import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { 
  Dialog,
  DialogContent,
} from '@/components/ui/dialog'
import { 
  Users, 
  UserPlus, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar,
  Building,
  Shield,
  Key,
  Activity,
  Edit,
  MoreHorizontal
} from 'lucide-react'
import { toast } from 'sonner'
import { MartialArtsLayout } from '@/components/layouts/MartialArtsLayout'
import { ResetPasswordModal } from '@/components/admin/ResetPasswordModal'
import { ManageInstitutionsModal } from '@/components/admin/ManageInstitutionsModal'
import { ManageModalitiesModal } from '@/components/admin/ManageModalitiesModal'
import { ManageContextualRolesModal } from '@/components/admin/ManageContextualRolesModal'

interface User {
  id: string
  name: string
  email: string
  phone?: string
  cpf?: string
  role: 'GODADMIN' | 'ADMIN' | 'INSTRUCTOR' | 'STUDENT'
  status: 'active' | 'inactive' | 'suspended'
  createdAt: string
  lastLogin?: string
  userInstitutions: Array<{
    institution: {
      id: string
      name: string
    }
    role: string
  }>
  _count: {
    userInstitutions: number
  }
}

const roleLabels = {
  GODADMIN: 'Super Admin',
  ADMIN: 'Administrador',
  INSTRUCTOR: 'Instrutor',
  STUDENT: 'Aluno'
}

const roleColors = {
  GODADMIN: 'purple' as const,
  ADMIN: 'blue' as const,
  INSTRUCTOR: 'green' as const,
  STUDENT: 'gray' as const
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [detailModalOpen, setDetailModalOpen] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [resetPasswordModalOpen, setResetPasswordModalOpen] = useState(false)
  const [manageInstitutionsModalOpen, setManageInstitutionsModalOpen] = useState(false)
  const [manageModalitiesModalOpen, setManageModalitiesModalOpen] = useState(false)
  const [manageContextualRolesModalOpen, setManageContextualRolesModalOpen] = useState(false)

  // Carregar usuários
  const loadUsers = async () => {
    try {
      setLoading(true)
      
      // Implementar chamada real da API
      const response = await fetch('/api/admin/users')
      if (!response.ok) {
        throw new Error('Falha ao carregar usuários')
      }
      const data = await response.json()
      setUsers(data.users || [])
    } catch (error) {
      console.error('Erro ao carregar usuários:', error)
      toast.error('Erro ao carregar usuários')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadUsers()
  }, [])

  // Colunas da tabela
  const columns = [
    {
      key: 'name',
      label: 'Usuário',
      sortable: true,
      render: (value: string, user: User) => (
        <div className="flex items-center space-x-3">
          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium">
            {user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
          </div>
          <div>
            <div className="font-medium">{user.name}</div>
            <div className="text-sm text-muted-foreground">{user.email}</div>
          </div>
        </div>
      )
    },
    {
      key: 'role',
      label: 'Função',
      sortable: true,
      filterable: true,
      render: (value: string) => (
        <Badge 
          variant="outline" 
          className={`bg-${roleColors[value as keyof typeof roleColors]}-100 text-${roleColors[value as keyof typeof roleColors]}-800 border-${roleColors[value as keyof typeof roleColors]}-200`}
        >
          <Shield className="h-3 w-3 mr-1" />
          {roleLabels[value as keyof typeof roleLabels]}
        </Badge>
      )
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      filterable: true,
      render: (value: string) => <StatusBadge status={value as any} />
    },
    {
      key: '_count.userInstitutions',
      label: 'Instituições',
      render: (value: any, user: User) => (
        <div className="flex items-center">
          <Building className="h-4 w-4 mr-1 text-muted-foreground" />
          {user._count.userInstitutions}
        </div>
      )
    },
    {
      key: 'createdAt',
      label: 'Criado em',
      sortable: true,
      render: (value: string) => {
        try {
          return new Date(value).toLocaleDateString('pt-BR')
        } catch {
          return 'Data inválida'
        }
      }
    }
  ]

  // Filtros
  const filters = [
    {
      key: 'role',
      label: 'Função',
      options: [
        { value: 'GODADMIN', label: 'Super Admin' },
        { value: 'ADMIN', label: 'Administrador' },
        { value: 'INSTRUCTOR', label: 'Instrutor' },
        { value: 'STUDENT', label: 'Aluno' }
      ]
    },
    {
      key: 'status',
      label: 'Status',
      options: [
        { value: 'active', label: 'Ativo' },
        { value: 'inactive', label: 'Inativo' },
        { value: 'suspended', label: 'Suspenso' }
      ]
    }
  ]

  // Campos do formulário de criação (apenas dados básicos)
  const userCreateFields = [
    {
      key: 'name',
      label: 'Nome Completo',
      type: 'text' as const,
      required: true,
      placeholder: 'Digite o nome completo'
    },
    {
      key: 'email',
      label: 'Email',
      type: 'email' as const,
      required: true,
      placeholder: 'Digite o email'
    },
    {
      key: 'password',
      label: 'Senha',
      type: 'password' as const,
      required: true,
      placeholder: 'Digite a senha inicial'
    }
  ]

  // Campos do formulário de edição (sem função - será gerenciada via Funções Contextuais)
  const userEditFields = [
    {
      key: 'name',
      label: 'Nome Completo',
      type: 'text' as const,
      required: true,
      placeholder: 'Digite o nome completo'
    },
    {
      key: 'email',
      label: 'Email',
      type: 'email' as const,
      required: true,
      placeholder: 'Digite o email'
    },
    {
      key: 'phone',
      label: 'Telefone',
      type: 'text' as const,
      placeholder: '(11) 99999-9999'
    },
    {
      key: 'cpf',
      label: 'CPF',
      type: 'text' as const,
      placeholder: '000.000.000-00'
    },
    {
      key: 'status',
      label: 'Status',
      type: 'select' as const,
      required: true,
      options: [
        { value: 'active', label: 'Ativo' },
        { value: 'inactive', label: 'Inativo' },
        { value: 'suspended', label: 'Suspenso' }
      ]
    }
  ]

  // Seções para visualização detalhada
  const userDetailSections = [
    {
      title: 'Informações Pessoais',
      fields: [
        { key: 'name', label: 'Nome Completo', icon: Users },
        { key: 'email', label: 'Email', type: 'email' as const, icon: Mail },
        { key: 'phone', label: 'Telefone', type: 'phone' as const, icon: Phone },
        { key: 'cpf', label: 'CPF' }
      ]
    },
    {
      title: 'Informações do Sistema',
      fields: [
        { 
          key: 'role', 
          label: 'Função', 
          icon: Shield,
          render: (value: string) => roleLabels[value as keyof typeof roleLabels]
        },
        { 
          key: 'status', 
          label: 'Status',
          render: (value: string) => <StatusBadge status={value as any} />
        },
        { key: 'createdAt', label: 'Data de Criação', type: 'datetime' as const, icon: Calendar },
        { key: 'lastLogin', label: 'Último Login', type: 'datetime' as const }
      ]
    },
    {
      title: 'Instituições',
      fields: [
        {
          key: 'userInstitutions',
          label: 'Instituições Vinculadas',
          render: (institutions: User['userInstitutions']) => (
            <div className="space-y-2">
              {institutions.length === 0 ? (
                <span className="text-muted-foreground italic">Nenhuma instituição vinculada</span>
              ) : (
                institutions.map((ui, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-muted rounded">
                    <span>{ui.institution.name}</span>
                    <Badge variant="outline">{ui.role}</Badge>
                  </div>
                ))
              )}
            </div>
          )
        }
      ]
    }
  ]

  // Ações da tabela
  const getRowActions = (user: User) => [
    createCommonActions.view(() => {
      setSelectedUser(user)
      setDetailModalOpen(true)
    }),
    createCommonActions.edit(() => {
      setSelectedUser(user)
      setIsCreating(false)
      setEditModalOpen(true)
    }),
    {
      key: 'reset-password',
      label: 'Redefinir Senha',
      icon: Key,
      onClick: () => {
        setSelectedUser(user)
        setResetPasswordModalOpen(true)
      },
      variant: 'outline' as const
    },
    {
      key: 'manage-institutions',
      label: 'Gerenciar Instituições',
      icon: Building,
      onClick: () => {
        setSelectedUser(user)
        setManageInstitutionsModalOpen(true)
      },
      variant: 'outline' as const
      },
      {
        key: 'manage-modalities',
        label: 'Gerenciar Modalidades',
        icon: Activity,
        onClick: () => {
          setSelectedUser(user)
          setManageModalitiesModalOpen(true)
        },
        variant: 'outline' as const
      },
      {
        key: 'contextual-roles',
        label: 'Funções Contextuais',
        icon: Shield,
        onClick: () => {
          setSelectedUser(user)
          setManageContextualRolesModalOpen(true)
        },
        variant: 'outline' as const
    },
    createCommonActions.delete(
      () => handleDeleteUser(user.id),
      `Tem certeza que deseja excluir o usuário "${user.name}"?`
    )
  ]

  // Handlers
  const handleCreateUser = () => {
    setSelectedUser(null)
    setIsCreating(true)
    setEditModalOpen(true)
  }

  const handleSaveUser = async (userData: any) => {
    try {
      if (isCreating) {
        // Criar usuário via API
        const response = await fetch('http://localhost:3333/admin/users', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
          },
          body: JSON.stringify({
            name: userData.name,
            email: userData.email,
            phone: userData.phone || undefined,
            cpf: userData.cpf || undefined,
          }),
        })

        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(errorData.message || 'Erro ao criar usuário')
        }

        const { user } = await response.json()
        
        // Adicionar o usuário criado à lista local
        const newUser: User = {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          cpf: user.cpf,
          role: 'STUDENT', // Função padrão temporária - será gerenciada via Funções Contextuais
          status: 'active', // Status padrão
          createdAt: user.createdAt,
          userInstitutions: [],
          _count: { userInstitutions: 0 }
        }
        setUsers(prev => [...prev, newUser])
        toast.success('Usuário criado com sucesso! Use "Funções Contextuais" para atribuir funções específicas por modalidade.')
      } else {
        // Atualizar usuário (mantém a função existente)
        const updatedUser: User = {
          ...selectedUser!,
          ...userData
        }
        setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u))
        toast.success('Usuário atualizado com sucesso!')
      }
    } catch (error) {
      console.error('Erro ao salvar usuário:', error)
      toast.error(error instanceof Error ? error.message : 'Erro ao salvar usuário')
      throw error
    }
  }

  const handleDeleteUser = async (userId: string) => {
    try {
      setUsers(prev => prev.filter(u => u.id !== userId))
      toast.success('Usuário excluído com sucesso!')
    } catch (error) {
      console.error('Erro ao excluir usuário:', error)
      toast.error('Erro ao excluir usuário')
    }
  }

  // Handlers para os novos modais
  const handleResetPasswordSuccess = () => {
    loadUsers() // Recarregar dados se necessário
  }

  const handleManageInstitutionsSuccess = () => {
    loadUsers() // Recarregar dados para atualizar contadores
  }

  const handleManageModalitiesSuccess = () => {
    loadUsers() // Recarregar dados se necessário
  }

  const handleManageContextualRolesSuccess = () => {
    loadUsers() // Recarregar dados para atualizar informações
  }

  return (
    <MartialArtsLayout>
      <div className="space-y-6">
        {/* Cabeçalho */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Gerenciar Usuários</h1>
            <p className="text-muted-foreground">
              Gerencie usuários, funções e permissões do sistema
            </p>
          </div>
          <Button onClick={handleCreateUser}>
            <UserPlus className="h-4 w-4 mr-2" />
            Novo Usuário
          </Button>
        </div>

        {/* Estatísticas */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Usuários</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{users.length}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Usuários Ativos</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {users.filter(u => u.status === 'active').length}
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Administradores</CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {users.filter(u => u.role === 'ADMIN' || u.role === 'GODADMIN').length}
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Instrutores</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {users.filter(u => u.role === 'INSTRUCTOR').length}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabela de usuários */}
        <Card>
          <CardHeader>
            <CardTitle>Lista de Usuários</CardTitle>
            <CardDescription>
              Visualize e gerencie todos os usuários do sistema
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DataTable
              data={users}
              columns={columns}
              filters={filters}
              loading={loading}
              searchPlaceholder="Buscar por nome, email ou CPF..."
              actions={(user) => <ActionButtons actions={getRowActions(user)} />}
              onRowClick={(user) => {
                setSelectedUser(user)
                setDetailModalOpen(true)
              }}
            />
          </CardContent>
        </Card>

        {/* Modal de edição */}
        <EditModal
          isOpen={editModalOpen}
          onClose={() => setEditModalOpen(false)}
          title={isCreating ? 'Criar Novo Usuário' : 'Editar Usuário'}
          description={isCreating ? 'Preencha os dados básicos do novo usuário. As funções serão atribuídas posteriormente via "Funções Contextuais".' : 'Atualize as informações do usuário'}
          data={selectedUser}
          fields={isCreating ? userCreateFields : userEditFields}
          onSave={handleSaveUser}
        />

        {/* Modal de detalhes */}
        {selectedUser && (
          <Dialog open={detailModalOpen} onOpenChange={setDetailModalOpen}>
            <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
              <DetailView
                data={selectedUser}
                title={selectedUser.name}
                subtitle={selectedUser.email}
                sections={userDetailSections}
                actions={{
                  onEdit: () => {
                    setDetailModalOpen(false)
                    setIsCreating(false)
                    setEditModalOpen(true)
                  },
                  onDelete: () => {
                    setDetailModalOpen(false)
                    handleDeleteUser(selectedUser.id)
                  }
                }}
              />
            </DialogContent>
          </Dialog>
        )}

        {/* Modal de redefinir senha */}
        <ResetPasswordModal
          user={selectedUser}
          isOpen={resetPasswordModalOpen}
          onClose={() => setResetPasswordModalOpen(false)}
          onSuccess={handleResetPasswordSuccess}
        />

        {/* Modal de gerenciar instituições */}
        <ManageInstitutionsModal
          user={selectedUser}
          isOpen={manageInstitutionsModalOpen}
          onClose={() => setManageInstitutionsModalOpen(false)}
          onSuccess={handleManageInstitutionsSuccess}
        />

        {/* Modal de gerenciar modalidades */}
        <ManageModalitiesModal
          user={selectedUser}
          isOpen={manageModalitiesModalOpen}
          onClose={() => setManageModalitiesModalOpen(false)}
          onSuccess={handleManageModalitiesSuccess}
        />

        {/* Modal de gerenciar funções contextuais */}
        <ManageContextualRolesModal
          user={selectedUser}
          isOpen={manageContextualRolesModalOpen}
          onClose={() => setManageContextualRolesModalOpen(false)}
          onSuccess={handleManageContextualRolesSuccess}
        />
      </div>
    </MartialArtsLayout>
  )
}