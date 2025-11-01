'use client';

import { useState, useEffect, useCallback } from 'react';
import { ClipboardList, Plus, Users, Eye, Edit } from 'lucide-react';
import { useMartialArtsContext } from '@/contexts/MartialArtsContext';
import { apiService } from '@/lib/api';

interface EvaluationCriterion {
  id: string;
  name: string;
  description: string | null;
  weight: number;
  maxPoints: number;
  evaluationScale: 'NUMERIC' | 'LETTER' | 'PASS_FAIL' | 'CUSTOM';
  orderIndex: number;
}

interface Evaluation {
  id: string;
  title: string;
  description: string | null;
  evaluationType: 'GRADUATION' | 'PERFORMANCE' | 'TECHNIQUE' | 'KNOWLEDGE';
  maxScore: number;
  passingScore: number;
  isActive: boolean;
  createdAt: string;
  createdBy: {
    id: string;
    name: string;
    email: string;
  };
  criteria: EvaluationCriterion[];
  _count: {
    results: number;
  };
}

interface EvaluationSystemProps {
  className?: string;
}

export function EvaluationSystem({ className = '' }: EvaluationSystemProps) {
  const { selectedModality, userRole } = useMartialArtsContext();
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<string>('all');
  const [showCreateForm, setShowCreateForm] = useState(false);

  const canCreateEvaluations = ['ADMIN', 'OWNER', 'GODADMIN', 'TRAINER'].includes(userRole || '');

  const fetchEvaluations = useCallback(async () => {
    if (!selectedModality) return;

    try {
      setLoading(true);
      setError(null);
      
      const params = new URLSearchParams();
      if (selectedType !== 'all') {
        params.append('type', selectedType);
      }
      
      const response = await apiService.getEvaluations(selectedModality.id, params.toString());
      setEvaluations(response.evaluations || []);
    } catch (err) {
      console.error('Erro ao carregar avaliações:', err);
      setError('Erro ao carregar avaliações');
    } finally {
      setLoading(false);
    }
  }, [selectedModality, selectedType]);

  useEffect(() => {
    if (selectedModality) {
      fetchEvaluations();
    }
  }, [selectedModality, selectedType, fetchEvaluations]);

  const getTypeColor = (type: string) => {
    const colors = {
      GRADUATION: 'bg-purple-100 text-purple-800',
      PERFORMANCE: 'bg-blue-100 text-blue-800',
      TECHNIQUE: 'bg-green-100 text-green-800',
      KNOWLEDGE: 'bg-yellow-100 text-yellow-800'
    };
    return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getTypeLabel = (type: string) => {
    const labels = {
      GRADUATION: 'Graduação',
      PERFORMANCE: 'Performance',
      TECHNIQUE: 'Técnica',
      KNOWLEDGE: 'Conhecimento'
    };
    return labels[type as keyof typeof labels] || type;
  };

  if (!selectedModality) {
    return (
      <div className={`bg-white rounded-lg shadow-sm border p-6 ${className}`}>
        <div className="text-center text-gray-500">
          <ClipboardList className="h-12 w-12 mx-auto mb-4 text-gray-300" />
          <p>Selecione uma modalidade para ver as avaliações</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className={`bg-white rounded-lg shadow-sm border p-6 ${className}`}>
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`bg-white rounded-lg shadow-sm border p-6 ${className}`}>
        <div className="text-center text-red-500">
          <p>{error}</p>
          <button
            onClick={fetchEvaluations}
            className="mt-2 px-4 py-2 bg-red-100 text-red-700 rounded hover:bg-red-200"
          >
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow-sm border ${className}`}>
      <div className="p-6 border-b">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-900 flex items-center">
            <ClipboardList className="h-6 w-6 mr-2 text-blue-600" />
            Sistema de Avaliações
          </h2>
          {canCreateEvaluations && (
            <button
              onClick={() => setShowCreateForm(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center"
            >
              <Plus className="h-4 w-4 mr-2" />
              Nova Avaliação
            </button>
          )}
        </div>
        
        <p className="text-gray-600 mb-4">
          Modalidade: {selectedModality.name}
        </p>

        {/* Filtros */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedType('all')}
            className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
              selectedType === 'all'
                ? 'bg-blue-100 text-blue-800'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Todas
          </button>
          {['GRADUATION', 'PERFORMANCE', 'TECHNIQUE', 'KNOWLEDGE'].map((type) => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                selectedType === type
                  ? 'bg-blue-100 text-blue-800'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {getTypeLabel(type)}
            </button>
          ))}
        </div>
      </div>

      <div className="p-6">
        {evaluations.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            <ClipboardList className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p>Nenhuma avaliação encontrada</p>
            {canCreateEvaluations && (
              <button
                onClick={() => setShowCreateForm(true)}
                className="mt-4 text-blue-600 hover:text-blue-800"
              >
                Criar primeira avaliação
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {evaluations.map((evaluation) => (
              <div
                key={evaluation.id}
                className="border rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 mb-1">
                      {evaluation.title}
                    </h3>
                    <span className={`inline-block px-2 py-1 text-xs rounded-full ${
                      getTypeColor(evaluation.evaluationType)
                    }`}>
                      {getTypeLabel(evaluation.evaluationType)}
                    </span>
                  </div>
                  <div className="flex items-center space-x-1">
                    {evaluation.isActive ? (
                      <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    ) : (
                      <span className="w-2 h-2 bg-gray-400 rounded-full"></span>
                    )}
                  </div>
                </div>

                {evaluation.description && (
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                    {evaluation.description}
                  </p>
                )}

                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Pontuação máxima:</span>
                    <span className="font-medium">{evaluation.maxScore}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Nota mínima:</span>
                    <span className="font-medium">{evaluation.passingScore}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Critérios:</span>
                    <span className="font-medium">{evaluation.criteria.length}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                  <div className="flex items-center">
                    <Users className="h-4 w-4 mr-1" />
                    {evaluation._count.results} avaliados
                  </div>
                  <div className="text-xs">
                    {new Date(evaluation.createdAt).toLocaleDateString('pt-BR')}
                  </div>
                </div>

                <div className="flex space-x-2">
                  <button className="flex-1 bg-blue-50 text-blue-600 px-3 py-2 rounded text-sm hover:bg-blue-100 flex items-center justify-center">
                    <Eye className="h-4 w-4 mr-1" />
                    Ver Resultados
                  </button>
                  {canCreateEvaluations && (
                    <button className="bg-gray-50 text-gray-600 px-3 py-2 rounded text-sm hover:bg-gray-100 flex items-center justify-center">
                      <Edit className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal para criar avaliação */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-900">Nova Avaliação</h3>
                <button
                  onClick={() => setShowCreateForm(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="text-center text-gray-500 py-8">
                <ClipboardList className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>Formulário de criação de avaliação em desenvolvimento</p>
                <p className="text-sm mt-2">Esta funcionalidade será implementada em breve</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}