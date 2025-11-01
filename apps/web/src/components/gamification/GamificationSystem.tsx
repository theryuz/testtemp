'use client';

import { useState, useEffect } from 'react';
import { Trophy, Star, Target, Award, TrendingUp, Users, Medal, Crown } from 'lucide-react';
import { useMartialArtsContext } from '@/contexts/MartialArtsContext';

interface Badge {
  id: string;
  name: string;
  description: string;
  iconUrl: string | null;
  color: string;
  category: 'FREQUENCY' | 'PERFORMANCE' | 'PARTICIPATION' | 'GRADUATION' | 'MODALITY' | 'INSTITUTION';
  earnedAt?: string;
}

interface UserStats {
  totalPoints: number;
  currentLevel: string;
  badges: Badge[];
  ranking: {
    position: number;
    totalUsers: number;
  };
  achievements: {
    totalBadges: number;
    monthlyPoints: number;
    streak: number;
  };
}

interface GamificationSystemProps {
  className?: string;
}

export function GamificationSystem({ className = '' }: GamificationSystemProps) {
  const { selectedInstitution } = useMartialArtsContext();
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState<'overview' | 'badges' | 'ranking'>('overview');

  const loadGamificationData = async () => {
    if (!selectedInstitution?.id) return;
    
    try {
      setLoading(true);
      
      // Carregar dados de gamificação do usuário
      const response = await fetch(`/api/gamification/user-stats?institutionId=${selectedInstitution.id}`);
      if (!response.ok) {
        throw new Error('Falha ao carregar dados de gamificação');
      }
      const data = await response.json();
      setUserStats(data.userStats);
    } catch (error) {
      console.error('Erro ao carregar dados de gamificação:', error);
      // Fallback para dados vazios em caso de erro
      setUserStats(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGamificationData();
  }, [selectedInstitution?.id]);

  const getBadgeIcon = (category: string) => {
    const icons = {
      FREQUENCY: Trophy,
      PERFORMANCE: Star,
      PARTICIPATION: Users,
      GRADUATION: Award,
      MODALITY: Target,
      INSTITUTION: Crown
    };
    return icons[category as keyof typeof icons] || Medal;
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      FREQUENCY: 'bg-blue-100 text-blue-800',
      PERFORMANCE: 'bg-yellow-100 text-yellow-800',
      PARTICIPATION: 'bg-green-100 text-green-800',
      GRADUATION: 'bg-purple-100 text-purple-800',
      MODALITY: 'bg-red-100 text-red-800',
      INSTITUTION: 'bg-indigo-100 text-indigo-800'
    };
    return colors[category as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getCategoryLabel = (category: string) => {
    const labels = {
      FREQUENCY: 'Frequência',
      PERFORMANCE: 'Performance',
      PARTICIPATION: 'Participação',
      GRADUATION: 'Graduação',
      MODALITY: 'Modalidade',
      INSTITUTION: 'Instituição'
    };
    return labels[category as keyof typeof labels] || category;
  };

  const getLevelProgress = (points: number) => {
    const levels = [
      { name: 'Iniciante', min: 0, max: 500 },
      { name: 'Intermediário', min: 500, max: 1500 },
      { name: 'Avançado', min: 1500, max: 3000 },
      { name: 'Expert', min: 3000, max: 5000 },
      { name: 'Mestre', min: 5000, max: Infinity }
    ];

    const currentLevel = levels.find(level => points >= level.min && points < level.max);
    if (!currentLevel) return { progress: 100, nextLevel: 'Mestre', pointsToNext: 0 };

    const progress = currentLevel.max === Infinity ? 100 : 
      ((points - currentLevel.min) / (currentLevel.max - currentLevel.min)) * 100;
    
    const nextLevelIndex = levels.findIndex(l => l.name === currentLevel.name) + 1;
    const nextLevel = nextLevelIndex < levels.length ? levels[nextLevelIndex].name : 'Mestre';
    const pointsToNext = currentLevel.max === Infinity ? 0 : currentLevel.max - points;

    return { progress, nextLevel, pointsToNext };
  };

  if (loading) {
    return (
      <div className={`bg-white rounded-lg shadow-sm border p-6 ${className}`}>
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-gray-200 rounded"></div>
            ))}
          </div>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!userStats) {
    return (
      <div className={`bg-white rounded-lg shadow-sm border p-6 ${className}`}>
        <div className="text-center text-gray-500">
          <Trophy className="h-12 w-12 mx-auto mb-4 text-gray-300" />
          <p>Dados de gamificação não disponíveis</p>
        </div>
      </div>
    );
  }

  const levelInfo = getLevelProgress(userStats.totalPoints);

  return (
    <div className={`bg-white rounded-lg shadow-sm border ${className}`}>
      <div className="p-6 border-b">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center">
          <Trophy className="h-6 w-6 mr-2 text-yellow-600" />
          Sistema de Gamificação
        </h2>
        <p className="text-gray-600 mt-1">
          Acompanhe seu progresso e conquistas
        </p>
      </div>

      {/* Tabs */}
      <div className="border-b">
        <nav className="flex space-x-8 px-6">
          {[
            { id: 'overview', label: 'Visão Geral', icon: TrendingUp },
            { id: 'badges', label: 'Badges', icon: Award },
            { id: 'ranking', label: 'Ranking', icon: Trophy }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedTab(tab.id as 'overview' | 'badges' | 'ranking')}
                className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center ${
                  selectedTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="h-4 w-4 mr-2" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-6">
        {selectedTab === 'overview' && (
          <div className="space-y-6">
            {/* Cards de Estatísticas */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-4 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-100 text-sm">Pontos Totais</p>
                    <p className="text-2xl font-bold">{userStats.totalPoints.toLocaleString()}</p>
                  </div>
                  <Star className="h-8 w-8 text-blue-200" />
                </div>
              </div>
              
              <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-4 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-green-100 text-sm">Nível Atual</p>
                    <p className="text-xl font-bold">{userStats.currentLevel}</p>
                  </div>
                  <Target className="h-8 w-8 text-green-200" />
                </div>
              </div>
              
              <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg p-4 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-purple-100 text-sm">Badges</p>
                    <p className="text-2xl font-bold">{userStats.achievements.totalBadges}</p>
                  </div>
                  <Award className="h-8 w-8 text-purple-200" />
                </div>
              </div>
              
              <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-lg p-4 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-yellow-100 text-sm">Ranking</p>
                    <p className="text-xl font-bold">#{userStats.ranking.position}</p>
                  </div>
                  <Trophy className="h-8 w-8 text-yellow-200" />
                </div>
              </div>
            </div>

            {/* Progresso do Nível */}
            <div className="bg-gray-50 rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Progresso do Nível</h3>
                <span className="text-sm text-gray-600">
                  {levelInfo.pointsToNext > 0 ? `${levelInfo.pointsToNext} pontos para ${levelInfo.nextLevel}` : 'Nível máximo!'}
                </span>
              </div>
              
              <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
                <div
                  className="bg-gradient-to-r from-blue-500 to-purple-600 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${levelInfo.progress}%` }}
                ></div>
              </div>
              
              <div className="flex justify-between text-sm text-gray-600">
                <span>{userStats.currentLevel}</span>
                <span>{Math.round(levelInfo.progress)}%</span>
                <span>{levelInfo.nextLevel}</span>
              </div>
            </div>

            {/* Conquistas Recentes */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Badges Recentes</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {userStats.badges.slice(0, 3).map((badge) => {
                  const IconComponent = getBadgeIcon(badge.category);
                  return (
                    <div key={badge.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-center space-x-3">
                        <div 
                          className="w-12 h-12 rounded-full flex items-center justify-center"
                          style={{ backgroundColor: badge.color + '20' }}
                        >
                          <IconComponent className="h-6 w-6" style={{ color: badge.color }} />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900">{badge.name}</h4>
                          <p className="text-sm text-gray-600 line-clamp-2">{badge.description}</p>
                          <span className={`inline-block mt-1 px-2 py-1 text-xs rounded-full ${
                            getCategoryColor(badge.category)
                          }`}>
                            {getCategoryLabel(badge.category)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {selectedTab === 'badges' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Todas as Badges</h3>
              <span className="text-sm text-gray-600">
                {userStats.badges.length} badges conquistadas
              </span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {userStats.badges.map((badge) => {
                const IconComponent = getBadgeIcon(badge.category);
                return (
                  <div key={badge.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-start space-x-3">
                      <div 
                        className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0"
                        style={{ backgroundColor: badge.color + '20' }}
                      >
                        <IconComponent className="h-6 w-6" style={{ color: badge.color }} />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{badge.name}</h4>
                        <p className="text-sm text-gray-600 mb-2">{badge.description}</p>
                        <div className="flex items-center justify-between">
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            getCategoryColor(badge.category)
                          }`}>
                            {getCategoryLabel(badge.category)}
                          </span>
                          {badge.earnedAt && (
                            <span className="text-xs text-gray-500">
                              {new Date(badge.earnedAt).toLocaleDateString('pt-BR')}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {selectedTab === 'ranking' && (
          <div className="space-y-6">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-full mb-4">
                <Trophy className="h-10 w-10 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900">#{userStats.ranking.position}</h3>
              <p className="text-gray-600">de {userStats.ranking.totalUsers} usuários</p>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-6">
              <h4 className="font-semibold text-gray-900 mb-4">Estatísticas do Ranking</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-blue-600">{userStats.achievements.monthlyPoints}</p>
                  <p className="text-sm text-gray-600">Pontos este mês</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600">{userStats.achievements.streak}</p>
                  <p className="text-sm text-gray-600">Dias consecutivos</p>
                </div>
              </div>
            </div>
            
            <div className="text-center text-gray-500">
              <Users className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>Ranking completo em desenvolvimento</p>
              <p className="text-sm mt-2">Em breve você poderá ver o ranking completo da sua instituição</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}