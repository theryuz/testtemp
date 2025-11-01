'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Award, Plus, Users, Trophy, Star, Target, Eye, Edit, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { MartialArtsLayout } from '@/components/layouts/MartialArtsLayout'
import { DataTable } from '@/components/admin/DataTable'
import { ActionButtons } from '@/components/admin/ActionButtons'
import { StatusBadge } from '@/components/admin/StatusBadge'
import { EditModal } from '@/components/admin/EditModal'
import { DetailModal } from '@/components/admin/DetailView'

interface BadgeType {
  id: string
  name: string
  description: string | null
  icon: string
  color: string
  criteria: string
  isActive: boolean
  createdAt: string
  updatedAt: string
  points: number
  category: string
  _count?: {
    userBadges: number
  }
}

export default function BadgesPage() {
  const [badges, setBadges] = useState<BadgeType[]>([])
  const [loading, setLoading] = useState(true)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)
  const [selectedBadge, setSelectedBadge] = useState<BadgeType | null>(null)

  useEffect(() => {
    loadBadges()
  }, [])

  const loadBadges = async () => {
    try {
      setLoading(true)
      
      // Implementar chamada real da API
      const response = await fetch('/api/admin/badges')
      if (!response.ok) {
        throw new Error('Falha ao carregar badges')
      }
      const data = await response.json()
      setBadges(data.badges || [])
    } catch (error) {
      console.error('Erro ao carregar badges:', error)
      toast.error('Erro ao carregar badges')
      // Fallback para dados vazios em caso de erro
      setBadges([])
    } finally {
      setLoading(false)
    }
  }

  // Configuração das colunas da tabela
  const columns = [
    {
      key: 'name',
      label: 'Badge',
      sortable: true,
      render: (value: string, badge: BadgeType) => (
        <div className="flex items-center gap-3">
          <div 
            className="h-10 w-10 rounded-full flex items-center justify-center text-lg"
            style={{ backgroundColor: badge.color + '20', color: badge.color }}
          >
            {badge.icon}
          </div>
          <div>
            <div className="font-medium">{badge.name}</div>
            <div className="text-sm text-muted-foreground">{badge.description}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      label: 'Categoria',
      sortable: true,
      render: (value: string) => (
        <Badge variant="outline">{value}</Badge>
      ),
    },
    {
      key: 'points',
      label: 'Pontos',
      sortable: true,
      render: (value: number) => (
        <div className="flex items-center gap-1">
          <Star className="h-4 w-4 text-yellow-500" />
          <span className="font-medium">{value}</span>
        </div>
      ),
    },
    {
      key: '_count.userBadges',
      label: 'Usuários',
      sortable: true,
      render: (value: any, badge: BadgeType) => (
        <div className="flex items-center gap-1">
          <Users className="h-4 w-4 text-muted-foreground" />
          <span>{badge._count?.userBadges || 0}</span>
        </div>
      ),
    },
    {
      key: 'isActive',
      label: 'Status',
      sortable: true,
      render: (value: boolean) => (
        <StatusBadge status={value ? 'active' : 'inactive'} />
      ),
    },
    {
      key: 'actions',
      label: 'Ações',
      render: (value: any, badge: BadgeType) => (
        <ActionButtons
          actions={[
            {
              key: 'view',
              label: 'Visualizar',
              icon: Eye,
              onClick: () => handleView(badge)
            },
            {
              key: 'edit',
              label: 'Editar',
              icon: Edit,
              onClick: () => handleEdit(badge)
            },
            {
              key: 'grant',
              label: 'Conceder Badge',
              icon: Award,
              onClick: () => handleGrantBadge(badge.id)
            },
            {
              key: 'delete',
              label: 'Excluir',
              icon: Trash2,
              variant: 'destructive' as const,
              requiresConfirmation: true,
              confirmationTitle: 'Excluir Badge',
              confirmationDescription: 'Tem certeza que deseja excluir este badge? Esta ação não pode ser desfeita.',
              onClick: () => handleDelete(badge.id)
            }
          ]}
          variant="dropdown"
        />
      ),
    },
  ]

  // Configuração dos filtros
  const filters = [
    {
      key: 'category',
      label: 'Categoria',
      type: 'select' as const,
      options: [
        { value: 'Iniciante', label: 'Iniciante' },
        { value: 'Frequência', label: 'Frequência' },
        { value: 'Técnica', label: 'Técnica' },
        { value: 'Conquista', label: 'Conquista' },
      ],
    },
    {
      key: 'isActive',
      label: 'Status',
      type: 'select' as const,
      options: [
        { value: 'true', label: 'Ativo' },
        { value: 'false', label: 'Inativo' },
      ],
    },
  ]

  // Configuração dos campos do formulário
  const formFields = [
    {
      key: 'name',
      label: 'Nome',
      type: 'text' as const,
      required: true,
      placeholder: 'Digite o nome do badge',
    },
    {
      key: 'description',
      label: 'Descrição',
      type: 'textarea' as const,
      placeholder: 'Digite a descrição do badge',
    },
    {
      key: 'icon',
      label: 'Ícone',
      type: 'select' as const,
      required: true,
      options: [
        { value: '🏆', label: '🏆 Troféu' },
        { value: '🥇', label: '🥇 Medalha de Ouro' },
        { value: '🥈', label: '🥈 Medalha de Prata' },
        { value: '🥉', label: '🥉 Medalha de Bronze' },
        { value: '⭐', label: '⭐ Estrela' },
        { value: '🌟', label: '🌟 Estrela Brilhante' },
        { value: '💎', label: '💎 Diamante' },
        { value: '👑', label: '👑 Coroa' },
        { value: '🎯', label: '🎯 Alvo' },
        { value: '🔥', label: '🔥 Fogo' },
        { value: '⚡', label: '⚡ Raio' },
        { value: '💪', label: '💪 Força' },
      ],
    },
    {
      key: 'color',
      label: 'Cor',
      type: 'select' as const,
      required: true,
      options: [
        { value: '#FFD700', label: 'Dourado' },
        { value: '#C0C0C0', label: 'Prata' },
        { value: '#CD7F32', label: 'Bronze' },
        { value: '#3B82F6', label: 'Azul' },
        { value: '#10B981', label: 'Verde' },
        { value: '#EF4444', label: 'Vermelho' },
        { value: '#8B5CF6', label: 'Roxo' },
        { value: '#EC4899', label: 'Rosa' },
      ],
    },
    {
      key: 'category',
      label: 'Categoria',
      type: 'select' as const,
      required: true,
      options: [
        { value: 'Iniciante', label: 'Iniciante' },
        { value: 'Frequência', label: 'Frequência' },
        { value: 'Técnica', label: 'Técnica' },
        { value: 'Conquista', label: 'Conquista' },
      ],
    },
    {
      key: 'points',
      label: 'Pontos',
      type: 'number' as const,
      required: true,
      placeholder: '10',
    },
    {
      key: 'criteria',
      label: 'Critérios de Obtenção',
      type: 'textarea' as const,
      required: true,
      placeholder: 'Descreva os critérios para obter este badge',
    },
    {
      key: 'isActive',
      label: 'Ativo',
      type: 'switch' as const,
    },
  ]

  // Configuração das seções de detalhes
  const detailSections = [
    {
      title: 'Informações Básicas',
      fields: [
        { key: 'name', label: 'Nome', type: 'text' as const },
        { key: 'description', label: 'Descrição', type: 'text' as const },
        { key: 'category', label: 'Categoria', type: 'text' as const },
        { key: 'points', label: 'Pontos', type: 'number' as const },
        { key: 'isActive', label: 'Status', type: 'boolean' as const, format: (value: boolean) => value ? 'Ativo' : 'Inativo' },
      ],
    },
    {
      title: 'Aparência',
      fields: [
        { key: 'icon', label: 'Ícone', type: 'text' as const },
        { key: 'color', label: 'Cor', type: 'text' as const },
      ],
    },
    {
      title: 'Critérios e Estatísticas',
      fields: [
        { key: 'criteria', label: 'Critérios de Obtenção', type: 'text' as const },
        { key: '_count.userBadges', label: 'Usuários com Badge', type: 'number' as const, format: (value: any, item: BadgeType) => item._count?.userBadges || 0 },
        { key: 'createdAt', label: 'Criado em', type: 'date' as const },
        { key: 'updatedAt', label: 'Atualizado em', type: 'date' as const },
      ],
    },
  ]

  // Handlers
  const handleCreate = () => {
    setSelectedBadge(null)
    setIsEditModalOpen(true)
  }

  const handleEdit = (badge: BadgeType) => {
    setSelectedBadge(badge)
    setIsEditModalOpen(true)
  }

  const handleView = (badge: BadgeType) => {
    setSelectedBadge(badge)
    setIsDetailModalOpen(true)
  }

  const handleSave = async (data: any) => {
    try {
      if (selectedBadge) {
        // Atualizar badge existente
        const updatedBadges = badges.map(badge =>
          badge.id === selectedBadge.id ? { ...badge, ...data, updatedAt: new Date().toISOString() } : badge
        )
        setBadges(updatedBadges)
        toast.success('Badge atualizado com sucesso!')
      } else {
        // Criar novo badge
        const newBadge: BadgeType = {
          id: Date.now().toString(),
          ...data,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          _count: { userBadges: 0 }
        }
        setBadges([...badges, newBadge])
        toast.success('Badge criado com sucesso!')
      }
      setIsEditModalOpen(false)
      setSelectedBadge(null)
    } catch (error) {
      console.error('Erro ao salvar badge:', error)
      toast.error('Erro ao salvar badge')
    }
  }

  const handleDelete = async (id: string) => {
    try {
      const updatedBadges = badges.filter(badge => badge.id !== id)
      setBadges(updatedBadges)
      toast.success('Badge excluído com sucesso!')
    } catch (error) {
      console.error('Erro ao excluir badge:', error)
      toast.error('Erro ao excluir badge')
    }
  }

  const handleGrantBadge = async (badgeId: string) => {
    // TODO: Implementar modal para conceder badge a usuários específicos
    toast.info('Funcionalidade de concessão de badge será implementada em breve')
  }

  return (
    <MartialArtsLayout>
      <div className="container mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
              <Award className="h-6 w-6 text-yellow-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Badges e Conquistas</h1>
              <p className="text-gray-600">Gerencie os badges e sistema de gamificação</p>
            </div>
          </div>
          <Button onClick={handleCreate}>
            <Plus className="mr-2 h-4 w-4" />
            Novo Badge
          </Button>
        </div>

        {/* Estatísticas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Award className="h-8 w-8 text-yellow-500" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total de Badges</p>
                  <p className="text-2xl font-bold text-gray-900">{badges.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Trophy className="h-8 w-8 text-green-500" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Badges Ativos</p>
                  <p className="text-2xl font-bold text-gray-900">{badges.filter(b => b.isActive).length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Users className="h-8 w-8 text-blue-500" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Badges Concedidos</p>
                  <p className="text-2xl font-bold text-gray-900">{badges.reduce((acc, b) => acc + (b._count?.userBadges || 0), 0)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Target className="h-8 w-8 text-purple-500" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Pontos Totais</p>
                  <p className="text-2xl font-bold text-gray-900">{badges.reduce((acc, b) => acc + b.points, 0)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabela de Badges */}
        <Card>
          <CardHeader>
            <CardTitle>Lista de Badges</CardTitle>
            <CardDescription>
              Gerencie todos os badges e conquistas do sistema
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DataTable
              data={badges}
              columns={columns}
              filters={filters}
              loading={loading}
              searchPlaceholder="Buscar badges..."
            />
          </CardContent>
        </Card>

        {/* Modal de Edição */}
        <EditModal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false)
            setSelectedBadge(null)
          }}
          onSave={handleSave}
          title={selectedBadge ? 'Editar Badge' : 'Novo Badge'}
          fields={formFields}
          data={selectedBadge}
        />

        {/* Modal de Detalhes */}
        {selectedBadge && (
          <DetailModal
            isOpen={isDetailModalOpen}
            onClose={() => {
              setIsDetailModalOpen(false)
              setSelectedBadge(null)
            }}
            title={selectedBadge.name}
            data={selectedBadge}
            sections={detailSections}
            actions={{
              onEdit: () => {
                setIsEditModalOpen(true)
                setIsDetailModalOpen(false)
              },
              onDelete: () => {
                handleDelete(selectedBadge.id)
                setIsDetailModalOpen(false)
                setSelectedBadge(null)
              }
            }}
          />
        )}
      </div>
    </MartialArtsLayout>
  )
}
