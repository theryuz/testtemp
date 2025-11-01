'use client'

import React, { useEffect, useState } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  User,
  Calendar,
  Trophy,
  Star,
  Building2,
  GraduationCap,
  TrendingUp,
  Users,
  Eye,
  EyeOff
} from 'lucide-react'

interface PublicProfileData {
  id: string
  name: string | null
  avatarUrl: string | null
  age: number | null
  profilePublic: boolean
  graduations: Array<{
    id: string
    level: string
    achievedAt: string
    modality: {
      id: string
      name: string
      color: string
    }
    institution: {
      id: string
      name: string
    }
  }>
  institutions: Array<{
    id: string
    name: string
    role: string
    joinedAt: string
  }>
  badges: Array<{
    id: string
    name: string
    description: string | null
    iconUrl: string | null
    color: string
    category: string
    earnedAt: string
  }>
  stats: {
    totalClasses: number
    totalAttendance: number
    attendanceRate: number
    totalPoints: number
    currentLevel: string
  }
}

interface PublicProfileProps {
  userId: string
  institutionId?: string
}

export function PublicProfile({ userId, institutionId }: PublicProfileProps) {
  const [profile, setProfile] = useState<PublicProfileData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setIsLoading(true)
        setError(null)

        const url = institutionId 
          ? `http://localhost:3333/profiles/${userId}/public?institutionId=${institutionId}`
          : `http://localhost:3333/profiles/${userId}/public`

        const response = await fetch(url)
        
        if (!response.ok) {
          throw new Error('Erro ao carregar perfil')
        }

        const data = await response.json()
        setProfile(data.profile)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erro desconhecido')
      } finally {
        setIsLoading(false)
      }
    }

    fetchProfile()
  }, [userId, institutionId])

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
              <Skeleton className="h-16 w-16 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-4 w-24" />
              </div>
            </div>
          </CardHeader>
        </Card>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
        </div>
      </div>
    )
  }

  if (error || !profile) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-48">
          <div className="text-center">
            <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">{error || 'Perfil não encontrado'}</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  // Se o perfil não é público, mostrar informações limitadas
  if (!profile.profilePublic) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-48">
          <div className="text-center">
            <EyeOff className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              Perfil Privado
            </h3>
            <p className="text-gray-500 dark:text-gray-400">
              {profile.name || 'Usuário'} mantém seu perfil privado
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho do Perfil */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarImage src={profile.avatarUrl || undefined} />
              <AvatarFallback>
                {profile.name?.charAt(0).toUpperCase() || 'U'}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {profile.name || 'Usuário'}
                </h1>
                <Eye className="h-4 w-4 text-green-500" />
              </div>
              <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                {profile.age && (
                  <span>{profile.age} anos</span>
                )}
                <Badge variant="outline">
                  {profile.stats.currentLevel}
                </Badge>
                <span>{profile.stats.totalPoints} pontos</span>
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Graduações */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5" />
              Graduações
            </CardTitle>
            <CardDescription>
              Faixas e níveis conquistados
            </CardDescription>
          </CardHeader>
          <CardContent>
            {profile.graduations.length === 0 ? (
              <p className="text-gray-500 text-center py-4">
                Nenhuma graduação registrada
              </p>
            ) : (
              <div className="space-y-3">
                {profile.graduations.map((graduation) => (
                  <div key={graduation.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-4 h-4 rounded-full" 
                        style={{ backgroundColor: graduation.modality.color }}
                      />
                      <div>
                        <p className="font-medium">{graduation.level}</p>
                        <p className="text-sm text-gray-500">{graduation.modality.name}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500">
                        {new Date(graduation.achievedAt).toLocaleDateString('pt-BR')}
                      </p>
                      <p className="text-xs text-gray-400">
                        {graduation.institution.name}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Estatísticas */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Estatísticas
            </CardTitle>
            <CardDescription>
              Desempenho e atividade
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <Users className="h-6 w-6 text-blue-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-blue-600">{profile.stats.totalClasses}</p>
                <p className="text-sm text-gray-600">Aulas</p>
              </div>
              <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <Calendar className="h-6 w-6 text-green-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-green-600">{profile.stats.totalAttendance}</p>
                <p className="text-sm text-gray-600">Presenças</p>
              </div>
              <div className="text-center p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                <TrendingUp className="h-6 w-6 text-yellow-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-yellow-600">{profile.stats.attendanceRate.toFixed(1)}%</p>
                <p className="text-sm text-gray-600">Frequência</p>
              </div>
              <div className="text-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                <Star className="h-6 w-6 text-purple-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-purple-600">{profile.stats.totalPoints}</p>
                <p className="text-sm text-gray-600">Pontos</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Badges */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5" />
              Conquistas
            </CardTitle>
            <CardDescription>
              Badges e reconhecimentos
            </CardDescription>
          </CardHeader>
          <CardContent>
            {profile.badges.length === 0 ? (
              <p className="text-gray-500 text-center py-4">
                Nenhuma conquista ainda
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {profile.badges.map((badge) => (
                  <div key={badge.id} className="flex items-center gap-2 p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <div 
                      className="w-8 h-8 rounded-full flex items-center justify-center" 
                      style={{ backgroundColor: badge.color + '20' }}
                    >
                      <Trophy className="h-4 w-4" style={{ color: badge.color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{badge.name}</p>
                      <p className="text-xs text-gray-500 truncate">
                        {new Date(badge.earnedAt).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Instituições */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Instituições
            </CardTitle>
            <CardDescription>
              Academias e dojos
            </CardDescription>
          </CardHeader>
          <CardContent>
            {profile.institutions.length === 0 ? (
              <p className="text-gray-500 text-center py-4">
                Nenhuma instituição registrada
              </p>
            ) : (
              <div className="space-y-3">
                {profile.institutions.map((institution) => (
                  <div key={institution.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <div>
                      <p className="font-medium">{institution.name}</p>
                      <Badge variant="secondary" className="text-xs mt-1">
                        {institution.role}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-500">
                      Desde {new Date(institution.joinedAt).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}