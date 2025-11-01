'use client'

import { useMartialArts } from '@/contexts/MartialArtsContext'

// Hierarquia de roles (do mais alto para o mais baixo)
const ROLE_HIERARCHY = {
  'GODADMIN': 6,
  'OWNER': 5,
  'ADMIN': 4,
  'INSTRUCTOR': 3,
  'FINANCIAL': 2,
  'STUDENT': 1
}

type UserRole = keyof typeof ROLE_HIERARCHY

interface PermissionConfig {
  roles: UserRole[]
  requiresModality?: boolean
  requiresInstitution?: boolean
}

export function usePermissions() {
  const { 
    effectiveRole, 
    userRole, 
    selectedInstitution, 
    selectedModality,
    contextualRoles 
  } = useMartialArts()

  const currentRole = (effectiveRole || userRole || 'STUDENT') as UserRole

  /**
   * Verifica se o usuário tem permissão para acessar uma funcionalidade
   */
  const hasPermission = (config: PermissionConfig): boolean => {
    // Verificar se o role atual está na lista de roles permitidos
    if (!config.roles.includes(currentRole)) {
      return false
    }

    // Verificar se requer modalidade selecionada
    if (config.requiresModality && !selectedModality) {
      return false
    }

    // Verificar se requer instituição selecionada
    if (config.requiresInstitution && !selectedInstitution) {
      return false
    }

    return true
  }

  /**
   * Verifica se o usuário tem um role específico ou superior
   */
  const hasRole = (requiredRole: UserRole): boolean => {
    const currentLevel = ROLE_HIERARCHY[currentRole] || 0
    const requiredLevel = ROLE_HIERARCHY[requiredRole] || 0
    return currentLevel >= requiredLevel
  }

  /**
   * Verifica se o usuário tem pelo menos um dos roles especificados
   */
  const hasAnyRole = (roles: UserRole[]): boolean => {
    return roles.includes(currentRole)
  }

  /**
   * Verifica se o usuário pode gerenciar alunos
   */
  const canManageStudents = (): boolean => {
    return hasPermission({
      roles: ['OWNER', 'ADMIN', 'INSTRUCTOR'],
      requiresInstitution: true
    })
  }

  /**
   * Verifica se o usuário pode gerenciar turmas
   */
  const canManageClasses = (): boolean => {
    return hasPermission({
      roles: ['OWNER', 'ADMIN', 'INSTRUCTOR'],
      requiresInstitution: true
    })
  }

  /**
   * Verifica se o usuário pode controlar frequência
   */
  const canManageAttendance = (): boolean => {
    return hasPermission({
      roles: ['INSTRUCTOR', 'ADMIN', 'OWNER'],
      requiresInstitution: true
    })
  }

  /**
   * Verifica se o usuário pode gerenciar avaliações
   */
  const canManageEvaluations = (): boolean => {
    return hasPermission({
      roles: ['INSTRUCTOR', 'ADMIN', 'OWNER'],
      requiresInstitution: true
    })
  }

  /**
   * Verifica se o usuário pode acessar dados financeiros
   */
  const canAccessFinancial = (): boolean => {
    return hasPermission({
      roles: ['OWNER', 'ADMIN', 'FINANCIAL'],
      requiresInstitution: true
    })
  }

  /**
   * Verifica se o usuário pode gerenciar a instituição
   */
  const canManageInstitution = (): boolean => {
    return hasPermission({
      roles: ['OWNER', 'ADMIN'],
      requiresInstitution: true
    })
  }

  /**
   * Verifica se o usuário pode ver relatórios
   */
  const canViewReports = (): boolean => {
    return hasPermission({
      roles: ['OWNER', 'ADMIN', 'INSTRUCTOR'],
      requiresInstitution: true
    })
  }

  /**
   * Verifica se o usuário é GODADMIN
   */
  const isGodAdmin = (): boolean => {
    return currentRole === 'GODADMIN'
  }

  /**
   * Verifica se o usuário pode acessar módulos educacionais
   */
  const canAccessEducational = (): boolean => {
    return hasPermission({
      roles: ['OWNER', 'ADMIN', 'INSTRUCTOR', 'STUDENT'],
      requiresModality: true
    })
  }

  /**
   * Verifica se o usuário pode aprender (acessar conteúdo de aprendizado)
   */
  const canLearn = (): boolean => {
    return hasPermission({
      roles: ['STUDENT', 'INSTRUCTOR'],
      requiresModality: true
    })
  }

  return {
    currentRole,
    hasPermission,
    hasRole,
    hasAnyRole,
    canManageStudents,
    canManageClasses,
    canManageAttendance,
    canManageEvaluations,
    canAccessFinancial,
    canManageInstitution,
    canViewReports,
    isGodAdmin,
    canAccessEducational,
    canLearn,
    // Dados do contexto para debug
    debug: {
      effectiveRole,
      userRole,
      selectedInstitution: selectedInstitution?.name,
      selectedModality: selectedModality?.name,
      contextualRolesCount: contextualRoles?.length || 0
    }
  }
}