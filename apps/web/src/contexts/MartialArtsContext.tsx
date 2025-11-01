'use client'

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'

interface Institution {
  id: string
  name: string
  slug: string
  avatarUrl: string | null
  role: string
}

interface Modality {
  id: string
  name: string
  description: string | null
  color: string
  graduationLevels: string[]
  institution?: {
    id: string
    name: string
    slug: string
  }
  userRole?: string
}

interface ContextualRole {
  id: string
  role: string
  institution?: {
    id: string
    name: string
    slug: string
  }
  modality?: {
    id: string
    name: string
  }
}

interface UserGraduation {
  id: string
  level: string
  achievedAt: string
  modality: Modality
}

interface MartialArtsContextType {
  // Seleção de contexto
  selectedInstitution: Institution | null
  selectedModality: Modality | null
  setSelectedInstitution: (institution: Institution | null) => void
  setSelectedModality: (modality: Modality | null) => void
  
  // Dados do usuário
  institutions: Institution[]
  modalities: Modality[]
  userGraduations: UserGraduation[]
  userRole: string | null
  contextualRoles: ContextualRole[]
  effectiveRole: string | null
  
  // Estados de carregamento
  isLoadingInstitutions: boolean
  isLoadingModalities: boolean
  
  // Funções
  refreshInstitutions: () => Promise<void>
  refreshModalities: () => Promise<void>
  getUserContext: () => Promise<{ graduations: UserGraduation[] } | null>
  getEffectiveRole: () => string
}

const MartialArtsContext = createContext<MartialArtsContextType | undefined>(undefined)

interface MartialArtsProviderProps {
  children: ReactNode
}

// Hierarquia de roles (do mais alto para o mais baixo)
const ROLE_HIERARCHY = {
  'GODADMIN': 6,
  'OWNER': 5,
  'ADMIN': 4,
  'INSTRUCTOR': 3,
  'FINANCIAL': 2,
  'STUDENT': 1
}

export function MartialArtsProvider({ children }: MartialArtsProviderProps) {
  const [selectedInstitution, setSelectedInstitution] = useState<Institution | null>(null)
  const [selectedModality, setSelectedModality] = useState<Modality | null>(null)
  const [institutions, setInstitutions] = useState<Institution[]>([])
  const [modalities, setModalities] = useState<Modality[]>([])
  const [userGraduations, setUserGraduations] = useState<UserGraduation[]>([])
  const [userRole, setUserRole] = useState<string | null>(null)
  const [contextualRoles, setContextualRoles] = useState<ContextualRole[]>([])
  const [effectiveRole, setEffectiveRole] = useState<string | null>(null)
  const [isLoadingInstitutions, setIsLoadingInstitutions] = useState(true)
  const [isLoadingModalities, setIsLoadingModalities] = useState(false)

  // Carregar instituições do usuário
  const refreshInstitutions = useCallback(async () => {
    try {
      setIsLoadingInstitutions(true)
      const token = localStorage.getItem('token')
      if (!token) return

      const response = await fetch('http://localhost:3333/organizations', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.ok) {
        const data = await response.json()
        setInstitutions(data.organizations || [])
        
        // Selecionar primeira instituição se não houver seleção
        if (!selectedInstitution && data.organizations?.length > 0) {
          setSelectedInstitution(data.organizations[0])
        }
      }
    } catch (error) {
      console.error('Erro ao carregar instituições:', error)
    } finally {
      setIsLoadingInstitutions(false)
    }
  }, [selectedInstitution])

  // Carregar modalidades disponíveis baseadas nas funções contextuais do usuário
  const refreshModalities = useCallback(async () => {
    try {
      setIsLoadingModalities(true)
      const token = localStorage.getItem('token')
      if (!token) return

      // Usar o novo endpoint que filtra modalidades por funções contextuais
      const response = await fetch('http://localhost:3333/user/modalities', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })
      
      if (response.ok) {
        const data = await response.json()
        // Transformar dados para manter compatibilidade
        const modalitiesData = data.modalities?.map((item: { id: string; name: string; description?: string; color?: string; institution?: any; userRole?: string }) => ({
          id: item.id,
          name: item.name,
          description: item.description,
          color: item.color,
          graduationLevels: [], // Será carregado quando necessário
          institution: item.institution,
          userRole: item.userRole
        })) || []
        setModalities(modalitiesData)
      }
    } catch (error) {
      console.error('Erro ao carregar modalidades:', error)
    } finally {
      setIsLoadingModalities(false)
    }
  }, [])

  // Obter contexto completo do usuário
  const getUserContext = useCallback(async () => {
    if (!selectedInstitution) return null

    try {
      const token = localStorage.getItem('token')
      if (!token) return null

      const url = selectedModality 
        ? `http://localhost:3333/user-context/${selectedInstitution.slug}?modalityId=${selectedModality.id}`
        : `http://localhost:3333/user-context/${selectedInstitution.slug}`

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.ok) {
        const data = await response.json()
        setUserGraduations(data.graduations || [])
        return data
      }
    } catch (error) {
      console.error('Erro ao obter contexto do usuário:', error)
    }
    return null
  }, [selectedInstitution, selectedModality])

  // Função para determinar a função contextual mais alta
  const getEffectiveRole = useCallback((): string => {
    // Se for GODADMIN, sempre retorna GODADMIN
    if (userRole === 'GODADMIN') {
      return 'GODADMIN'
    }

    // Se não há modalidade selecionada, usar role base do token
    if (!selectedModality || !contextualRoles.length) {
      return userRole || 'STUDENT'
    }

    // Encontrar roles contextuais para a modalidade selecionada
    const modalityRoles = contextualRoles.filter(role => 
      role.modality?.id === selectedModality.id
    )

    // Se não há roles contextuais para esta modalidade, usar role da instituição
    if (!modalityRoles.length) {
      const institutionRoles = contextualRoles.filter(role => 
        role.institution?.id === selectedInstitution?.id && !role.modality
      )
      
      if (institutionRoles.length) {
        // Encontrar o role mais alto na instituição
        const highestInstitutionRole = institutionRoles.reduce((highest, current) => {
          const currentLevel = ROLE_HIERARCHY[current.role as keyof typeof ROLE_HIERARCHY] || 0
          const highestLevel = ROLE_HIERARCHY[highest.role as keyof typeof ROLE_HIERARCHY] || 0
          return currentLevel > highestLevel ? current : highest
        })
        return highestInstitutionRole.role
      }
      
      return userRole || 'STUDENT'
    }

    // Encontrar o role mais alto na modalidade
    const highestModalityRole = modalityRoles.reduce((highest, current) => {
      const currentLevel = ROLE_HIERARCHY[current.role as keyof typeof ROLE_HIERARCHY] || 0
      const highestLevel = ROLE_HIERARCHY[highest.role as keyof typeof ROLE_HIERARCHY] || 0
      return currentLevel > highestLevel ? current : highest
    })

    return highestModalityRole.role
  }, [userRole, selectedModality, selectedInstitution, contextualRoles])

  // Obter role do usuário a partir do JWT token
  const getUserRoleFromToken = () => {
    try {
      const token = localStorage.getItem('token')
      if (token) {
        const payload = JSON.parse(atob(token.split('.')[1]))
        if (payload.role) {
          setUserRole(payload.role)
        }
        // Carregar funções contextuais do token se disponíveis
        if (payload.contextualRoles) {
          setContextualRoles(payload.contextualRoles as ContextualRole[])
        }
      }
    } catch (error) {
      console.error('Erro ao obter role do usuário:', error)
    }
  }

  // Carregar dados iniciais
  useEffect(() => {
    getUserRoleFromToken()
    refreshInstitutions()
    refreshModalities()
  }, [refreshInstitutions, refreshModalities])

  // Atualizar contexto quando seleção mudar
  useEffect(() => {
    if (selectedInstitution) {
      getUserContext()
    }
  }, [selectedInstitution, selectedModality, getUserContext])

  // Atualizar effective role quando contexto mudar
  useEffect(() => {
    const newEffectiveRole = getEffectiveRole()
    setEffectiveRole(newEffectiveRole)
  }, [getEffectiveRole, selectedModality, selectedInstitution, contextualRoles, userRole])

  const value: MartialArtsContextType = {
    selectedInstitution,
    selectedModality,
    setSelectedInstitution,
    setSelectedModality,
    institutions,
    modalities,
    userGraduations,
    userRole,
    contextualRoles,
    effectiveRole,
    isLoadingInstitutions,
    isLoadingModalities,
    refreshInstitutions,
    refreshModalities,
    getUserContext,
    getEffectiveRole
  }

  return (
    <MartialArtsContext.Provider value={value}>
      {children}
    </MartialArtsContext.Provider>
  )
}

export function useMartialArts() {
  const context = useContext(MartialArtsContext)
  if (context === undefined) {
    throw new Error('useMartialArts must be used within a MartialArtsProvider')
  }
  return context
}

// Alias para compatibilidade com imports existentes
export const useMartialArtsContext = useMartialArts