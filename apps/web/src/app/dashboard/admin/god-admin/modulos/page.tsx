'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { BookOpen, Plus, Users, Clock, Star, Eye, Edit, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { MartialArtsLayout } from '@/components/layouts/MartialArtsLayout'
import { DataTable } from '@/components/admin/DataTable'
import { ActionButtons } from '@/components/admin/ActionButtons'
import { StatusBadge } from '@/components/admin/StatusBadge'
import { EditModal } from '@/components/admin/EditModal'
import { DetailModal } from '@/components/admin/DetailView'

interface EducationalModule {
  id: string
  title: string
  description: string | null
  content: string
  order: number
  isPublished: boolean
  createdAt: string
  updatedAt: string
  level: string
  duration: number
  _count?: {
    lessons: number
  }
}

export default function ModulosPage() {
  const [modules, setModules] = useState<EducationalModule[]>([])
  const [loading, setLoading] = useState(true)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)
  const [selectedModule, setSelectedModule] = useState<EducationalModule | null>(null)

  useEffect(() => {
    loadModules()
  }, [])

  const loadModules = async () => {
    try {
      setLoading(true)
      
      // Implementar chamada real da API
      const response = await fetch('/api/admin/modules')
      if (!response.ok) {
        throw new Error('Falha ao carregar módulos')
      }
      const data = await response.json()
      setModules(data.modules || [])
    } catch (error) {
      console.error('Erro ao carregar módulos:', error)
      toast.error('Erro ao carregar módulos')
      // Fallback para dados vazios em caso de erro
      setModules([])
    } finally {
      setLoading(false)
    }
  }

  // Configuração das colunas da tabela
  const columns = [
    {
      key: 'title',
      label: 'Módulo',
      sortable: true,
      render: (value: string, module: EducationalModule) => (
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
            <BookOpen className="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <div className="font-medium">{module.title}</div>
            <div className="text-sm text-muted-foreground">{module.description}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'level',
      label: 'Nível',
      sortable: true,
      render: (value: string) => (
        <Badge variant={value === 'Iniciante' ? 'default' : value === 'Intermediário' ? 'secondary' : 'destructive'}>
          {value}
        </Badge>
      ),
    },
    {
      key: 'duration',
      label: 'Duração',
      sortable: true,
      render: (value: number) => (
        <div className="flex items-center gap-1">
          <Clock className="h-4 w-4 text-muted-foreground" />
          <span>{value} min</span>
        </div>
      ),
    },
    {
      key: '_count.lessons',
      label: 'Aulas',
      sortable: true,
      render: (value: any, module: EducationalModule) => (
        <div className="flex items-center gap-1">
          <Users className="h-4 w-4 text-muted-foreground" />
          <span>{module._count?.lessons || 0}</span>
        </div>
      ),
    },
    {
      key: 'isPublished',
      label: 'Status',
      sortable: true,
      render: (value: boolean) => (
        <StatusBadge status={value ? 'published' : 'draft'} />
      ),
    },
    {
      key: 'actions',
      label: 'Ações',
      render: (value: any, module: EducationalModule) => (
        <ActionButtons
          actions={[
            {
              key: 'view',
              label: 'Visualizar',
              icon: Eye,
              onClick: () => handleView(module)
            },
            {
              key: 'edit',
              label: 'Editar',
              icon: Edit,
              onClick: () => handleEdit(module)
            },
            {
              key: 'delete',
              label: 'Excluir',
              icon: Trash2,
              variant: 'destructive' as const,
              onClick: () => handleDelete(module.id),
              requiresConfirmation: true,
              confirmationTitle: 'Excluir módulo',
              confirmationDescription: 'Esta ação não pode ser desfeita. O módulo será permanentemente removido.'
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
      key: 'level',
      label: 'Nível',
      type: 'select' as const,
      options: [
        { value: 'Iniciante', label: 'Iniciante' },
        { value: 'Intermediário', label: 'Intermediário' },
        { value: 'Avançado', label: 'Avançado' },
      ],
    },
    {
      key: 'isPublished',
      label: 'Status',
      type: 'select' as const,
      options: [
        { value: 'true', label: 'Publicado' },
        { value: 'false', label: 'Rascunho' },
      ],
    },
  ]

  // Configuração dos campos do formulário
  const formFields = [
    {
      key: 'title',
      label: 'Título',
      type: 'text' as const,
      required: true,
      placeholder: 'Digite o título do módulo',
    },
    {
      key: 'description',
      label: 'Descrição',
      type: 'textarea' as const,
      placeholder: 'Digite a descrição do módulo',
    },
    {
      key: 'content',
      label: 'Conteúdo',
      type: 'textarea' as const,
      placeholder: 'Digite o conteúdo do módulo',
    },
    {
      key: 'level',
      label: 'Nível',
      type: 'select' as const,
      required: true,
      options: [
        { value: 'Iniciante', label: 'Iniciante' },
        { value: 'Intermediário', label: 'Intermediário' },
        { value: 'Avançado', label: 'Avançado' },
      ],
    },
    {
      key: 'duration',
      label: 'Duração (minutos)',
      type: 'number' as const,
      required: true,
      placeholder: '60',
    },
    {
      key: 'order',
      label: 'Ordem',
      type: 'number' as const,
      required: true,
      placeholder: '1',
    },
    {
      key: 'isPublished',
      label: 'Publicado',
      type: 'switch' as const,
    },
  ]

  // Configuração das seções de detalhes
  const detailSections = [
    {
      title: 'Informações Básicas',
      fields: [
        { key: 'title', label: 'Título', type: 'text' as const },
        { key: 'description', label: 'Descrição', type: 'text' as const },
        { key: 'level', label: 'Nível', type: 'text' as const },
        { key: 'duration', label: 'Duração', type: 'text' as const, format: (value: number) => `${value} minutos` },
        { key: 'order', label: 'Ordem', type: 'number' as const },
        { key: 'isPublished', label: 'Status', type: 'boolean' as const, format: (value: boolean) => value ? 'Publicado' : 'Rascunho' },
      ],
    },
    {
      title: 'Conteúdo',
      fields: [
        { key: 'content', label: 'Conteúdo', type: 'text' as const },
      ],
    },
    {
      title: 'Estatísticas',
      fields: [
        { key: '_count.lessons', label: 'Número de Aulas', type: 'number' as const, format: (value: any, item: EducationalModule) => item._count?.lessons || 0 },
        { key: 'createdAt', label: 'Criado em', type: 'date' as const },
        { key: 'updatedAt', label: 'Atualizado em', type: 'date' as const },
      ],
    },
  ]

  // Handlers
  const handleCreate = () => {
    setSelectedModule(null)
    setIsEditModalOpen(true)
  }

  const handleEdit = (module: EducationalModule) => {
    setSelectedModule(module)
    setIsEditModalOpen(true)
  }

  const handleView = (module: EducationalModule) => {
    setSelectedModule(module)
    setIsDetailModalOpen(true)
  }

  const handleSave = async (data: any) => {
    try {
      if (selectedModule) {
        // Atualizar módulo existente
        const updatedModules = modules.map(module =>
          module.id === selectedModule.id ? { ...module, ...data, updatedAt: new Date().toISOString() } : module
        )
        setModules(updatedModules)
        toast.success('Módulo atualizado com sucesso!')
      } else {
        // Criar novo módulo
        const newModule: EducationalModule = {
          id: Date.now().toString(),
          ...data,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          _count: { lessons: 0 }
        }
        setModules([...modules, newModule])
        toast.success('Módulo criado com sucesso!')
      }
      setIsEditModalOpen(false)
      setSelectedModule(null)
    } catch (error) {
      console.error('Erro ao salvar módulo:', error)
      toast.error('Erro ao salvar módulo')
    }
  }

  const handleDelete = async (id: string) => {
    try {
      const updatedModules = modules.filter(module => module.id !== id)
      setModules(updatedModules)
      toast.success('Módulo excluído com sucesso!')
    } catch (error) {
      console.error('Erro ao excluir módulo:', error)
      toast.error('Erro ao excluir módulo')
    }
  }

  return (
    <MartialArtsLayout>
      <div className="container mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <BookOpen className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Módulos Educacionais</h1>
              <p className="text-gray-600">Gerencie os módulos de conteúdo educacional</p>
            </div>
          </div>
          <Button onClick={handleCreate}>
            <Plus className="mr-2 h-4 w-4" />
            Novo Módulo
          </Button>
        </div>

        {/* Estatísticas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <BookOpen className="h-8 w-8 text-blue-500" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total de Módulos</p>
                  <p className="text-2xl font-bold text-gray-900">{modules.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Star className="h-8 w-8 text-green-500" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Publicados</p>
                  <p className="text-2xl font-bold text-gray-900">{modules.filter(m => m.isPublished).length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Users className="h-8 w-8 text-purple-500" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total de Aulas</p>
                  <p className="text-2xl font-bold text-gray-900">{modules.reduce((acc, m) => acc + (m._count?.lessons || 0), 0)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Clock className="h-8 w-8 text-orange-500" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Duração Total</p>
                  <p className="text-2xl font-bold text-gray-900">{modules.reduce((acc, m) => acc + m.duration, 0)} min</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabela de Módulos */}
        <Card>
          <CardHeader>
            <CardTitle>Lista de Módulos</CardTitle>
            <CardDescription>
              Gerencie todos os módulos educacionais do sistema
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DataTable
              data={modules}
              columns={columns}
              filters={filters}
              loading={loading}
              searchPlaceholder="Buscar módulos..."
            />
          </CardContent>
        </Card>

        {/* Modal de Edição */}
        <EditModal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false)
            setSelectedModule(null)
          }}
          onSave={handleSave}
          title={selectedModule ? 'Editar Módulo' : 'Novo Módulo'}
          fields={formFields}
          data={selectedModule}
        />

        {/* Modal de Detalhes */}
        {selectedModule && (
          <DetailModal
            isOpen={isDetailModalOpen}
            onClose={() => {
              setIsDetailModalOpen(false)
              setSelectedModule(null)
            }}
            title={selectedModule.title}
            data={selectedModule}
            sections={detailSections}
            actions={{
              onEdit: () => {
                setIsEditModalOpen(true)
                setIsDetailModalOpen(false)
              },
              onDelete: () => {
                handleDelete(selectedModule.id)
                setIsDetailModalOpen(false)
                setSelectedModule(null)
              }
            }}
          />
        )}
      </div>
    </MartialArtsLayout>
  )
}
