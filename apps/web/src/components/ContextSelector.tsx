'use client'

import React from 'react'
import { Building2, GraduationCap } from 'lucide-react'
import { useMartialArts } from '@/contexts/MartialArtsContext'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'

export function ContextSelector() {
  const {
    selectedInstitution,
    selectedModality,
    setSelectedInstitution,
    setSelectedModality,
    institutions,
    modalities,
    userGraduations,
    isLoadingInstitutions,
    isLoadingModalities
  } = useMartialArts()

  // Obter graduação atual do usuário na modalidade selecionada
  const currentGraduation = selectedModality 
    ? userGraduations.find(grad => grad.modality.id === selectedModality.id)
    : null

  return (
    <div className="flex items-center gap-4 p-4 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
      {/* Seletor de Instituição */}
      <div className="flex items-center gap-2">
        <Building2 className="h-5 w-5 text-gray-500" />
        <div className="min-w-[200px]">
          {isLoadingInstitutions ? (
            <Skeleton className="h-10 w-full" />
          ) : (
            <Select
              value={selectedInstitution?.id || ''}
              onValueChange={(value) => {
                const institution = institutions.find(inst => inst.id === value)
                setSelectedInstitution(institution || null)
                // Reset modalidade quando trocar instituição
                setSelectedModality(null)
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Selecione uma instituição" />
              </SelectTrigger>
              <SelectContent>
                {institutions.map((institution) => (
                  <SelectItem key={institution.id} value={institution.id}>
                    <div className="flex items-center gap-2">
                      {institution.avatarUrl && (
                        <img 
                          src={institution.avatarUrl} 
                          alt={institution.name}
                          className="w-4 h-4 rounded-full"
                        />
                      )}
                      <span>{institution.name}</span>
                      <Badge variant="secondary" className="text-xs">
                        {institution.role}
                      </Badge>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
      </div>

      {/* Separador */}
      <div className="h-6 w-px bg-gray-300 dark:bg-gray-600" />

      {/* Seletor de Modalidade */}
      <div className="flex items-center gap-2">
        <GraduationCap className="h-5 w-5 text-gray-500" />
        <div className="min-w-[180px]">
          {isLoadingModalities ? (
            <Skeleton className="h-10 w-full" />
          ) : (
            <Select
              value={selectedModality?.id || ''}
              onValueChange={(value) => {
                const modality = modalities.find(mod => mod.id === value)
                setSelectedModality(modality || null)
              }}
              disabled={!selectedInstitution}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Selecione uma modalidade" />
              </SelectTrigger>
              <SelectContent>
                {modalities
                  .filter(modality => 
                    !selectedInstitution || 
                    !modality.institution || 
                    modality.institution.id === selectedInstitution.id
                  )
                  .map((modality) => (
                  <SelectItem key={modality.id} value={modality.id}>
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: modality.color }}
                      />
                      <span>{modality.name}</span>
                      {modality.userRole && (
                        <Badge variant="secondary" className="text-xs ml-1">
                          {modality.userRole}
                        </Badge>
                      )}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
      </div>

      {/* Graduação Atual */}
      {currentGraduation && (
        <>
          <div className="h-6 w-px bg-gray-300 dark:bg-gray-600" />
          <div className="flex items-center gap-2">
            <Badge 
              variant="outline" 
              className="border-2"
              style={{ 
                borderColor: selectedModality?.color,
                color: selectedModality?.color
              }}
            >
              {currentGraduation.level}
            </Badge>
          </div>
        </>
      )}

      {/* Informações da Seleção */}
      {selectedInstitution && (
        <div className="ml-auto flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <span>Contexto ativo:</span>
          <span className="font-medium">{selectedInstitution.name}</span>
          {selectedModality && (
            <>
              <span>•</span>
              <span className="font-medium">{selectedModality.name}</span>
            </>
          )}
        </div>
      )}
    </div>
  )
}