'use client'

import React, { useEffect, useState } from 'react'
import { useMartialArts } from '@/contexts/MartialArtsContext'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Users,
  GraduationCap,
  Calendar,
  Trophy,
  TrendingUp,
  Clock,
  Star,
  MessageCircle
} from 'lucide-react'

interface DashboardStats {
  totalStudents: number
  totalClasses: number
  attendanceRate: number
  totalBadges: number
  recentActivities: Array<{
    id: string
    type: string
    description: string
    timestamp: string
  }>
}

function DashboardContent() {
  const { selectedInstitution, selectedModality, userGraduations } = useMartialArts()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [userRole, setUserRole] = useState('STUDENT')

  // Simular carregamento de estatísticas
  useEffect(() => {
    const loadStats = async () => {
      setIsLoading(true)
      
      try {
        // Fazer chamada real à API
        const response = await fetch(`http://localhost:3333/organizations/${selectedInstitution}/dashboard/stats${selectedModality ? `?modalityId=${selectedModality}` : ''}`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
            'Content-Type': 'application/json'
          }
        })

        if (response.ok) {
          const data = await response.json()
          setStats(data)
        } else {
          // Fallback para dados mock em caso de erro
          setStats({
            totalStudents: 45,
            totalClasses: 8,
            attendanceRate: 87.5,
            totalBadges: 12,
            recentActivities: [
              {
                id: '1',
                type: 'attendance',
                description: 'Você marcou presença na aula de Judô',
                timestamp: '2 horas atrás'
              },
              {
                id: '2',
                type: 'badge',
                description: 'Você conquistou o badge "Frequentador"',
                timestamp: '1 dia atrás'
              },
              {
                id: '3',
                type: 'evaluation',
                description: 'Nova avaliação disponível em Karatê',
                timestamp: '2 dias atrás'
              }
            ]
          })
        }
      } catch (error) {
        console.error('Erro ao carregar estatísticas:', error)
        // Fallback para dados mock
        setStats({
          totalStudents: 45,
          totalClasses: 8,
          attendanceRate: 87.5,
          totalBadges: 12,
          recentActivities: [
            {
              id: '1',
              type: 'attendance',
              description: 'Você marcou presença na aula de Judô',
              timestamp: '2 horas atrás'
            },
            {
              id: '2',
              type: 'badge',
              description: 'Você conquistou o badge "Frequentador"',
              timestamp: '1 dia atrás'
            },
            {
              id: '3',
              type: 'evaluation',
              description: 'Nova avaliação disponível em Karatê',
              timestamp: '2 dias atrás'
            }
          ]
        })
      }
      
      setIsLoading(false)
    }

    if (selectedInstitution) {
      loadStats()
    }
  }, [selectedInstitution, selectedModality])

  if (!selectedInstitution) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <GraduationCap className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            Selecione uma Instituição
          </h3>
          <p className="text-gray-500 dark:text-gray-400">
            Escolha uma instituição no seletor acima para começar
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Dashboard
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Bem-vindo ao {selectedInstitution.name}
          {selectedModality && ` - ${selectedModality.name}`}
        </p>
      </div>

      {/* Graduações do Usuário */}
      {userGraduations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5" />
              Suas Graduações
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {userGraduations.map((graduation) => (
                <Badge
                  key={graduation.id}
                  variant="outline"
                  className="border-2"
                  style={{
                    borderColor: graduation.modality.color,
                    color: graduation.modality.color
                  }}
                >
                  {graduation.modality.name}: {graduation.level}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Alunos</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold">{stats?.totalStudents}</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Turmas Ativas</CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold">{stats?.totalClasses}</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Taxa de Frequência</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold">{stats?.attendanceRate}%</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Badges Conquistados</CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold">{stats?.totalBadges}</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Atividades Recentes */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Atividades Recentes
          </CardTitle>
          <CardDescription>
            Suas últimas atividades na plataforma
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="space-y-1 flex-1">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {stats?.recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                    {activity.type === 'attendance' && <Calendar className="h-5 w-5 text-blue-600" />}
                    {activity.type === 'badge' && <Trophy className="h-5 w-5 text-yellow-600" />}
                    {activity.type === 'evaluation' && <MessageCircle className="h-5 w-5 text-green-600" />}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {activity.description}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {activity.timestamp}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default function MartialArtsDashboard() {
  return <DashboardContent />
}