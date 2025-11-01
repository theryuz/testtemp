'use client';

import { useState, useEffect, useCallback } from 'react';
import { Book, Lock, Clock, ChevronRight } from 'lucide-react';
import { useMartialArtsContext } from '@/contexts/MartialArtsContext';
import { apiService } from '@/lib/api';

interface Lesson {
  id: string;
  title: string;
  content: string;
  orderIndex: number;
}

interface EducationalModule {
  id: string;
  title: string;
  description: string;
  requiredLevel: string;
  orderIndex: number;
  lessons: Lesson[];
  isUnlocked: boolean;
  progress: {
    completedLessons: number;
    totalLessons: number;
    percentage: number;
  };
}

interface EducationalModulesProps {
  className?: string;
}

export function EducationalModules({ className = '' }: EducationalModulesProps) {
  const { selectedModality, userGraduations } = useMartialArtsContext();
  const [modules, setModules] = useState<EducationalModule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedModule, setSelectedModule] = useState<EducationalModule | null>(null);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);

  const fetchModules = useCallback(async () => {
    if (!selectedModality) return;

    try {
      setLoading(true);
      setError(null);
      
      const response = await apiService.getEducationalModules(selectedModality.id);
      setModules(response.modules || []);
    } catch (err) {
      console.error('Erro ao carregar módulos:', err);
      setError('Erro ao carregar módulos educacionais');
    } finally {
      setLoading(false);
    }
  }, [selectedModality]);

  useEffect(() => {
    if (selectedModality) {
      fetchModules();
    }
  }, [selectedModality, fetchModules]);

  const getProgressColor = (percentage: number) => {
    if (percentage === 100) return 'text-green-600';
    if (percentage > 0) return 'text-blue-600';
    return 'text-gray-400';
  };

  if (!selectedModality) {
    return (
      <div className={`bg-white rounded-lg shadow-sm border p-6 ${className}`}>
        <div className="text-center text-gray-500">
          <Book className="h-12 w-12 mx-auto mb-4 text-gray-300" />
          <p>Selecione uma modalidade para ver os módulos educacionais</p>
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
              <div key={i} className="h-20 bg-gray-200 rounded"></div>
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
            onClick={fetchModules}
            className="mt-2 px-4 py-2 bg-red-100 text-red-700 rounded hover:bg-red-200"
          >
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }

  if (selectedLesson) {
    return (
      <div className={`bg-white rounded-lg shadow-sm border ${className}`}>
        <div className="p-6 border-b">
          <button
            onClick={() => setSelectedLesson(null)}
            className="text-blue-600 hover:text-blue-800 mb-4 flex items-center"
          >
            <ChevronRight className="h-4 w-4 rotate-180 mr-1" />
            Voltar aos módulos
          </button>
          <h2 className="text-2xl font-bold text-gray-900">{selectedLesson.title}</h2>
          {selectedModule && (
            <p className="text-gray-600 mt-1">Módulo: {selectedModule.title}</p>
          )}
        </div>
        <div className="p-6">
          <div className="prose max-w-none">
            <div className="whitespace-pre-wrap text-gray-700 leading-relaxed">
              {selectedLesson.content}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow-sm border ${className}`}>
      <div className="p-6 border-b">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center">
          <Book className="h-6 w-6 mr-2 text-blue-600" />
          Módulos Educacionais
        </h2>
        <p className="text-gray-600 mt-1">
          Modalidade: {selectedModality.name}
        </p>
      </div>

      <div className="p-6">
        {modules.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            <Book className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p>Nenhum módulo educacional disponível para esta modalidade</p>
          </div>
        ) : (
          <div className="space-y-4">
            {modules.map((module) => {
              const currentGraduation = userGraduations.find(
                g => g.modality.id === selectedModality.id
              );
              
              return (
                <div
                  key={module.id}
                  className={`border rounded-lg p-4 transition-all duration-200 ${
                    module.isUnlocked
                      ? 'hover:shadow-md cursor-pointer border-gray-200'
                      : 'border-gray-100 bg-gray-50'
                  }`}
                  onClick={() => module.isUnlocked && setSelectedModule(module)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center mb-2">
                        {module.isUnlocked ? (
                          <Book className="h-5 w-5 text-blue-600 mr-2" />
                        ) : (
                          <Lock className="h-5 w-5 text-gray-400 mr-2" />
                        )}
                        <h3 className={`font-semibold ${
                          module.isUnlocked ? 'text-gray-900' : 'text-gray-500'
                        }`}>
                          {module.title}
                        </h3>
                        <span className={`ml-2 px-2 py-1 text-xs rounded-full ${
                          module.isUnlocked ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-600'
                        }`}>
                          {module.requiredLevel}
                        </span>
                      </div>
                      
                      <p className={`text-sm mb-3 ${
                        module.isUnlocked ? 'text-gray-600' : 'text-gray-400'
                      }`}>
                        {module.description}
                      </p>

                      {module.isUnlocked ? (
                        <div className="flex items-center justify-between">
                          <div className="flex items-center text-sm text-gray-500">
                            <Clock className="h-4 w-4 mr-1" />
                            {module.lessons.length} lições
                          </div>
                          
                          <div className="flex items-center">
                            <div className={`text-sm font-medium mr-2 ${
                              getProgressColor(module.progress.percentage)
                            }`}>
                              {module.progress.percentage}%
                            </div>
                            <div className="w-20 h-2 bg-gray-200 rounded-full overflow-hidden">
                              <div
                                className={`h-full transition-all duration-300 ${
                                  module.progress.percentage === 100 ? 'bg-green-500' : 'bg-blue-500'
                                }`}
                                style={{ width: `${module.progress.percentage}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="text-sm text-gray-400">
                          Requer graduação: {module.requiredLevel}
                          {currentGraduation && (
                            <span className="ml-2">
                              (Atual: {currentGraduation.level})
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    
                    {module.isUnlocked && (
                      <ChevronRight className="h-5 w-5 text-gray-400 ml-4" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal para exibir lições do módulo */}
      {selectedModule && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[80vh] overflow-hidden">
            <div className="p-6 border-b">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-900">{selectedModule.title}</h3>
                <button
                  onClick={() => setSelectedModule(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
              <p className="text-gray-600 mt-2">{selectedModule.description}</p>
            </div>
            
            <div className="p-6 max-h-96 overflow-y-auto">
              <div className="space-y-3">
                {selectedModule.lessons.map((lesson, index) => (
                  <div
                    key={lesson.id}
                    className="border rounded-lg p-4 hover:shadow-sm cursor-pointer transition-all duration-200"
                    onClick={() => {
                      setSelectedLesson(lesson);
                      setSelectedModule(null);
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium mr-3">
                          {index + 1}
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">{lesson.title}</h4>
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-gray-400" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}