'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { BookOpen, Plus, Users, Clock, Video, FileText, Eye, Edit, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { MartialArtsLayout } from '@/components/layouts/MartialArtsLayout'
import { DataTable } from '@/components/admin/DataTable'
import { ActionButtons } from '@/components/admin/ActionButtons'
import { StatusBadge } from '@/components/admin/StatusBadge'
import { EditModal } from '@/components/admin/EditModal'
import { DetailModal } from '@/components/admin/DetailView'

interface Lesson {
  id: string
  title: string
  description: string | null
  content: string
  videoUrl: string | null
  duration: number
  order: number
  isPublished: boolean
  moduleId: string
  moduleName: string
  createdAt: string
  updatedAt: string
  difficulty: string
  materials: string[]
  _count?: {
    completions: number
  }
}

export default function AulasPage() {
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [loading, setLoading] = useState(true)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null)

  useEffect(() => {
    loadLessons()
  }, [])

  const loadLessons = async () => {
    try {
      setLoading(true)
      
      // Implementar chamada real da API
      const response = await fetch('/api/admin/lessons')
      if (!response.ok) {
        throw new Error('Falha ao carregar aulas')
      }
      const data = await response.json()
      setLessons(data.lessons || [])
    } catch (error) {
      console.error('Erro ao carregar aulas:', error)
      toast.error('Erro ao carregar aulas')
      // Fallback para dados vazios em caso de erro
      setLessons([])
    } finally {
      setLoading(false)
    }
  }

  // Configuração das colunas da tabela
  const columns = [
    {
      key: 'title',
      label: 'Aula',
      sortable: true,
      render: (value: string, lesson: Lesson) => (
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center">
            {lesson.videoUrl ? (
              <Video className="h-5 w-5 text-green-600" />
            ) : (
              <FileText className="h-5 w-5 text-green-600" />
            )}
          </div>
          <div>
            <div className="font-medium">{lesson.title}</div>
            <div className="text-sm text-muted-foreground">{lesson.description}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'moduleName',
      label: 'Módulo',
      sortable: true,
      render: (value: string) => (
        <Badge variant="outline">{value}</Badge>
      ),
    },
    {
      key: 'difficulty',
      label: 'Dificuldade',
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
      key: '_count.completions',
      label: 'Conclusões',
      sortable: true,
      render: (value: any, lesson: Lesson) => (
        <div className="flex items-center gap-1">
          <Users className="h-4 w-4 text-muted-foreground" />
          <span>{lesson._count?.completions || 0}</span>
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
      render: (value: any, lesson: Lesson) => (
        <ActionButtons
          actions={[
            {
              key: 'view',
              label: 'Visualizar',
              icon: Eye,
              onClick: () => handleView(lesson)
            },
            {
              key: 'edit',
              label: 'Editar',
              icon: Edit,
              onClick: () => handleEdit(lesson)
            },
            {
              key: 'preview',
              label: 'Preview da Aula',
              icon: BookOpen,
              onClick: () => handlePreview(lesson.id)
            },
            {
              key: 'delete',
              label: 'Excluir',
              icon: Trash2,
              variant: 'destructive' as const,
              requiresConfirmation: true,
              confirmationTitle: 'Excluir Aula',
              confirmationDescription: 'Tem certeza que deseja excluir esta aula? Esta ação não pode ser desfeita.',
              onClick: () => handleDelete(lesson.id)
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
      key: 'moduleName',
      label: 'Módulo',
      type: 'select' as const,
      options: [
        { value: 'Fundamentos das Artes Marciais', label: 'Fundamentos das Artes Marciais' },
        { value: 'Técnicas Básicas de Defesa', label: 'Técnicas Básicas de Defesa' },
        { value: 'Filosofia das Artes Marciais', label: 'Filosofia das Artes Marciais' },
      ],
    },
    {
      key: 'difficulty',
      label: 'Dificuldade',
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
      placeholder: 'Digite o título da aula',
    },
    {
      key: 'description',
      label: 'Descrição',
      type: 'textarea' as const,
      placeholder: 'Digite a descrição da aula',
    },
    {
      key: 'content',
      label: 'Conteúdo',
      type: 'textarea' as const,
      required: true,
      placeholder: 'Digite o conteúdo da aula',
    },
    {
      key: 'moduleId',
      label: 'Módulo',
      type: 'select' as const,
      required: true,
      options: [
        { value: '1', label: 'Fundamentos das Artes Marciais' },
        { value: '2', label: 'Técnicas Básicas de Defesa' },
        { value: '3', label: 'Filosofia das Artes Marciais' },
      ],
    },
    {
      key: 'difficulty',
      label: 'Dificuldade',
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
      placeholder: '30',
    },
    {
      key: 'order',
      label: 'Ordem',
      type: 'number' as const,
      required: true,
      placeholder: '1',
    },
    {
      key: 'videoUrl',
      label: 'URL do Vídeo',
      type: 'text' as const,
      placeholder: 'https://example.com/video.mp4',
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
        { key: 'moduleName', label: 'Módulo', type: 'text' as const },
        { key: 'difficulty', label: 'Dificuldade', type: 'text' as const },
        { key: 'duration', label: 'Duração', type: 'text' as const, format: (value: number) => `${value} minutos` },
        { key: 'order', label: 'Ordem', type: 'number' as const },
        { key: 'isPublished', label: 'Status', type: 'boolean' as const, format: (value: boolean) => value ? 'Publicado' : 'Rascunho' },
      ],
    },
    {
      title: 'Conteúdo',
      fields: [
        { key: 'content', label: 'Conteúdo', type: 'text' as const },
        { key: 'videoUrl', label: 'URL do Vídeo', type: 'url' as const },
        { key: 'materials', label: 'Materiais', type: 'text' as const, format: (value: string[]) => value?.join(', ') || 'Nenhum material' },
      ],
    },
    {
      title: 'Estatísticas',
      fields: [
        { key: '_count.completions', label: 'Conclusões', type: 'number' as const, format: (value: any, item: Lesson) => item._count?.completions || 0 },
        { key: 'createdAt', label: 'Criado em', type: 'date' as const },
        { key: 'updatedAt', label: 'Atualizado em', type: 'date' as const },
      ],
    },
  ]

  // Handlers
  const handleCreate = () => {
    setSelectedLesson(null)
    setIsEditModalOpen(true)
  }

  const handleEdit = (lesson: Lesson) => {
    setSelectedLesson(lesson)
    setIsEditModalOpen(true)
  }

  const handleView = (lesson: Lesson) => {
    setSelectedLesson(lesson)
    setIsDetailModalOpen(true)
  }

  const handleSave = async (data: any) => {
    try {
      if (selectedLesson) {
        // Atualizar aula existente
        const updatedLessons = lessons.map(lesson => {
          if (lesson.id === selectedLesson.id) {
            const moduleName = getModuleName(data.moduleId)
            return { ...lesson, ...data, moduleName, updatedAt: new Date().toISOString() }
          }
          return lesson
        })
        setLessons(updatedLessons)
        toast.success('Aula atualizada com sucesso!')
      } else {
        // Criar nova aula
        const moduleName = getModuleName(data.moduleId)
        const newLesson: Lesson = {
          id: Date.now().toString(),
          ...data,
          moduleName,
          materials: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          _count: { completions: 0 }
        }
        setLessons([...lessons, newLesson])
        toast.success('Aula criada com sucesso!')
      }
      setIsEditModalOpen(false)
      setSelectedLesson(null)
    } catch (error) {
      console.error('Erro ao salvar aula:', error)
      toast.error('Erro ao salvar aula')
    }
  }

  const handleDelete = async (id: string) => {
    try {
      const updatedLessons = lessons.filter(lesson => lesson.id !== id)
      setLessons(updatedLessons)
      toast.success('Aula excluída com sucesso!')
    } catch (error) {
      console.error('Erro ao excluir aula:', error)
      toast.error('Erro ao excluir aula')
    }
  }

  const handlePreview = async (lessonId: string) => {
    // TODO: Implementar preview da aula
    toast.info('Funcionalidade de preview será implementada em breve')
  }

  const getModuleName = (moduleId: string): string => {
    const moduleNames: { [key: string]: string } = {
      '1': 'Fundamentos das Artes Marciais',
      '2': 'Técnicas Básicas de Defesa',
      '3': 'Filosofia das Artes Marciais'
    }
    return moduleNames[moduleId] || 'Módulo Desconhecido'
  }

  return (
    <MartialArtsLayout>
      <div className="container mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <BookOpen className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Aulas Educacionais</h1>
              <p className="text-gray-600">Gerencie o conteúdo das aulas e materiais</p>
            </div>
          </div>
          <Button onClick={handleCreate}>
            <Plus className="mr-2 h-4 w-4" />
            Nova Aula
          </Button>
        </div>

        {/* Estatísticas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <BookOpen className="h-8 w-8 text-green-500" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total de Aulas</p>
                  <p className="text-2xl font-bold text-gray-900">{lessons.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Video className="h-8 w-8 text-blue-500" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Com Vídeo</p>
                  <p className="text-2xl font-bold text-gray-900">{lessons.filter(l => l.videoUrl).length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Users className="h-8 w-8 text-purple-500" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Conclusões</p>
                  <p className="text-2xl font-bold text-gray-900">{lessons.reduce((acc, l) => acc + (l._count?.completions || 0), 0)}</p>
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
                  <p className="text-2xl font-bold text-gray-900">{lessons.reduce((acc, l) => acc + l.duration, 0)} min</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabela de Aulas */}
        <Card>
          <CardHeader>
            <CardTitle>Lista de Aulas</CardTitle>
            <CardDescription>
              Gerencie todas as aulas educacionais do sistema
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DataTable
              data={lessons}
              columns={columns}
              filters={filters}
              loading={loading}
              searchPlaceholder="Buscar aulas..."
            />
          </CardContent>
        </Card>

        {/* Modal de Edição */}
        <EditModal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false)
            setSelectedLesson(null)
          }}
          onSave={handleSave}
          title={selectedLesson ? 'Editar Aula' : 'Nova Aula'}
          fields={formFields}
          data={selectedLesson}
        />

        {/* Modal de Detalhes */}
        {selectedLesson && (
          <DetailModal
            isOpen={isDetailModalOpen}
            onClose={() => {
              setIsDetailModalOpen(false)
              setSelectedLesson(null)
            }}
            title={selectedLesson.title}
            data={selectedLesson}
            sections={detailSections}
            actions={{
              onEdit: () => {
                setIsEditModalOpen(true)
                setIsDetailModalOpen(false)
              }
            }}
          />
        )}
      </div>
    </MartialArtsLayout>
  )
}