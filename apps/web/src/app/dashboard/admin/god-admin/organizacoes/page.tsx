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
import { 
  Dialog,
  DialogContent,
} from '@/components/ui/dialog'
import { 
  Building2, 
  Users, 
  MapPin, 
  Phone, 
  Mail, 
  Globe,
  Plus,
  Calendar
} from 'lucide-react'
import { toast } from 'sonner'
import { MartialArtsLayout } from '@/components/layouts/MartialArtsLayout'

interface Organization {
  id: string
  name: string
  description?: string
  address?: string
  phone?: string
  email?: string
  website?: string
  status: 'active' | 'inactive'
  createdAt: string
  _count: {
    members: number
  }
}

export default function OrganizationsPage() {
  const [organizations, setOrganizations] = useState<Organization[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedOrganization, setSelectedOrganization] = useState<Organization | null>(null)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [detailModalOpen, setDetailModalOpen] = useState(false)
  const [isCreating, setIsCreating] = useState(false)

  // Carregar organizações
  const loadOrganizations = async () => {
    try {
      setLoading(true)
      
      // Implementar chamada real da API
      const response = await fetch('/api/admin/organizations')
      if (!response.ok) {
        throw new Error('Falha ao carregar organizações')
      }
      const data = await response.json()
      setOrganizations(data.organizations || [])
    } catch (error) {
      console.error('Erro ao carregar organizações:', error)
      toast.error('Erro ao carregar organizações')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadOrganizations()
  }, [])

  // Colunas da tabela
  const columns = [
    {
      key: 'name',
      label: 'Organização',
      sortable: true,
      render: (value: string, org: Organization) => (
        <div className="space-y-1">
          <div className="font-medium">{org.name}</div>
          {org.description && (
            <div className="text-sm text-muted-foreground line-clamp-1">
              {org.description}
            </div>
          )}
        </div>
      )
    },
    {
      key: 'address',
      label: 'Endereço',
      render: (value: string) => (
        value ? (
          <div className="flex items-center text-sm">
            <MapPin className="h-4 w-4 mr-1 text-muted-foreground" />
            <span className="truncate max-w-[200px]">{value}</span>
          </div>
        ) : (
          <span className="text-muted-foreground italic">Não informado</span>
        )
      )
    },
    {
      key: 'phone',
      label: 'Contato',
      render: (value: string, org: Organization) => (
        <div className="space-y-1">
          {org.phone && (
            <div className="flex items-center text-sm">
              <Phone className="h-4 w-4 mr-1 text-muted-foreground" />
              {org.phone}
            </div>
          )}
          {org.email && (
            <div className="flex items-center text-sm">
              <Mail className="h-4 w-4 mr-1 text-muted-foreground" />
              <span className="truncate max-w-[150px]">{org.email}</span>
            </div>
          )}
        </div>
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
      key: '_count.members',
      label: 'Membros',
      sortable: true,
      render: (value: any, org: Organization) => (
        <div className="flex items-center">
          <Users className="h-4 w-4 mr-1 text-muted-foreground" />
          {org._count.members}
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
      key: 'status',
      label: 'Status',
      options: [
        { value: 'active', label: 'Ativa' },
        { value: 'inactive', label: 'Inativa' }
      ]
    }
  ]

  // Campos do formulário de edição
  const organizationFormFields = [
    {
      key: 'name',
      label: 'Nome da Organização',
      type: 'text' as const,
      required: true,
      placeholder: 'Digite o nome da organização'
    },
    {
      key: 'description',
      label: 'Descrição',
      type: 'textarea' as const,
      placeholder: 'Descreva a organização'
    },
    {
      key: 'address',
      label: 'Endereço',
      type: 'text' as const,
      placeholder: 'Endereço completo'
    },
    {
      key: 'phone',
      label: 'Telefone',
      type: 'text' as const,
      placeholder: '(11) 99999-9999'
    },
    {
      key: 'email',
      label: 'Email',
      type: 'email' as const,
      placeholder: 'contato@organizacao.com'
    },
    {
      key: 'website',
      label: 'Website',
      type: 'text' as const,
      placeholder: 'https://www.organizacao.com'
    },
    {
      key: 'status',
      label: 'Status',
      type: 'select' as const,
      required: true,
      options: [
        { value: 'active', label: 'Ativa' },
        { value: 'inactive', label: 'Inativa' }
      ]
    }
  ]

  // Seções para visualização detalhada
  const organizationDetailSections = [
    {
      title: 'Informações Básicas',
      fields: [
        { key: 'name', label: 'Nome', icon: Building2 },
        { key: 'description', label: 'Descrição' },
        { 
          key: 'status', 
          label: 'Status',
          render: (value: string) => <StatusBadge status={value as any} />
        }
      ]
    },
    {
      title: 'Informações de Contato',
      fields: [
        { key: 'address', label: 'Endereço', icon: MapPin },
        { key: 'phone', label: 'Telefone', type: 'phone' as const, icon: Phone },
        { key: 'email', label: 'Email', type: 'email' as const, icon: Mail },
        { key: 'website', label: 'Website', type: 'url' as const, icon: Globe }
      ]
    },
    {
      title: 'Estatísticas',
      fields: [
        { 
          key: '_count.members', 
          label: 'Total de Membros', 
          icon: Users,
          render: (value: number) => `${value} membros`
        },
        { key: 'createdAt', label: 'Data de Criação', type: 'datetime' as const, icon: Calendar }
      ]
    }
  ]

  // Ações da tabela
  const getRowActions = (organization: Organization) => [
    createCommonActions.view(() => {
      setSelectedOrganization(organization)
      setDetailModalOpen(true)
    }),
    createCommonActions.edit(() => {
      setSelectedOrganization(organization)
      setIsCreating(false)
      setEditModalOpen(true)
    }),
    createCommonActions.delete(
      () => handleDeleteOrganization(organization.id),
      `Tem certeza que deseja excluir a organização "${organization.name}"?`
    )
  ]

  // Handlers
  const handleCreateOrganization = () => {
    setSelectedOrganization(null)
    setIsCreating(true)
    setEditModalOpen(true)
  }

  const handleSaveOrganization = async (orgData: Organization) => {
    try {
      if (isCreating) {
        // Simular criação
        const newOrganization: Organization = {
          ...orgData,
          id: Date.now().toString(),
          createdAt: new Date().toISOString(),
          _count: { members: 0 }
        }
        setOrganizations(prev => [...prev, newOrganization])
        toast.success('Organização criada com sucesso!')
      } else {
        // Simular atualização
        setOrganizations(prev => prev.map(o => o.id === orgData.id ? orgData : o))
        toast.success('Organização atualizada com sucesso!')
      }
    } catch (error) {
      console.error('Erro ao salvar organização:', error)
      throw error
    }
  }

  const handleDeleteOrganization = async (orgId: string) => {
    try {
      setOrganizations(prev => prev.filter(o => o.id !== orgId))
      toast.success('Organização excluída com sucesso!')
    } catch (error) {
      console.error('Erro ao excluir organização:', error)
      toast.error('Erro ao excluir organização')
    }
  }

  return (
    <MartialArtsLayout>
      <div className="space-y-6">
        {/* Cabeçalho */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Gerenciar Organizações</h1>
            <p className="text-muted-foreground">
              Gerencie academias, dojos e outras organizações do sistema
            </p>
          </div>
          <Button onClick={handleCreateOrganization}>
            <Plus className="h-4 w-4 mr-2" />
            Nova Organização
          </Button>
        </div>

        {/* Estatísticas */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Organizações</CardTitle>
              <Building2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{organizations.length}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Organizações Ativas</CardTitle>
              <Building2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {organizations.filter(o => o.status === 'active').length}
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Membros</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {organizations.reduce((acc, org) => acc + (org._count?.members || 0), 0)}
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Média de Membros</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {organizations.length > 0 
                  ? Math.round(organizations.reduce((acc, org) => acc + (org._count?.members || 0), 0) / organizations.length)
                  : 0
                }
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabela de organizações */}
        <Card>
          <CardHeader>
            <CardTitle>Lista de Organizações</CardTitle>
            <CardDescription>
              Visualize e gerencie todas as organizações do sistema
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DataTable
              data={organizations}
              columns={columns}
              filters={filters}
              loading={loading}
              searchPlaceholder="Buscar por nome, endereço ou descrição..."
              actions={(organization) => <ActionButtons actions={getRowActions(organization)} />}
              onRowClick={(organization) => {
                setSelectedOrganization(organization)
                setDetailModalOpen(true)
              }}
            />
          </CardContent>
        </Card>

        {/* Modal de edição */}
        <EditModal
          isOpen={editModalOpen}
          onClose={() => setEditModalOpen(false)}
          title={isCreating ? 'Criar Nova Organização' : 'Editar Organização'}
          description={isCreating ? 'Preencha os dados da nova organização' : 'Atualize as informações da organização'}
          data={selectedOrganization}
          fields={organizationFormFields}
          onSave={handleSaveOrganization}
        />

        {/* Modal de detalhes */}
        {selectedOrganization && (
          <Dialog open={detailModalOpen} onOpenChange={setDetailModalOpen}>
            <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
              <DetailView
                data={selectedOrganization}
                title={selectedOrganization.name}
                subtitle={selectedOrganization.description}
                sections={organizationDetailSections}
                actions={{
                  onEdit: () => {
                    setDetailModalOpen(false)
                    setIsCreating(false)
                    setEditModalOpen(true)
                  },
                  onDelete: () => {
                    setDetailModalOpen(false)
                    handleDeleteOrganization(selectedOrganization.id)
                  }
                }}
              />
            </DialogContent>
          </Dialog>
        )}
      </div>
    </MartialArtsLayout>
  )
}