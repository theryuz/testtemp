import { toast } from 'sonner'

interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  status?: number
}

interface RequestOptions extends RequestInit {
  timeout?: number
}

/**
 * Interceptador de API robusto para tratamento centralizado de erros
 * e padronização de chamadas HTTP
 */
export async function safeApiCall<T = any>(
  url: string,
  options: RequestOptions = {}
): Promise<ApiResponse<T>> {
  const { timeout = 10000, ...fetchOptions } = options

  try {
    // Configurar headers padrão
    const defaultHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
    }

    // Adicionar headers customizados
    if (fetchOptions.headers) {
      Object.assign(defaultHeaders, fetchOptions.headers)
    }

    // Adicionar token de autenticação se disponível
    const token = localStorage.getItem('token')
    if (token) {
      defaultHeaders['Authorization'] = `Bearer ${token}`
    }

    // Configurar timeout
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), timeout)

    try {
      const response = await fetch(url, {
        ...fetchOptions,
        headers: defaultHeaders,
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      // Verificar se a resposta é bem-sucedida
      if (!response.ok) {
        let errorMessage = `Erro ${response.status}: ${response.statusText}`
        
        try {
          const errorData = await response.json()
          errorMessage = errorData.message || errorMessage
        } catch {
          // Se não conseguir parsear o JSON, usar a mensagem padrão
        }

        // Tratamento específico para diferentes códigos de status
        switch (response.status) {
          case 401:
            errorMessage = 'Sessão expirada. Faça login novamente.'
            // Opcional: redirecionar para login
            // window.location.href = '/login'
            break
          case 403:
            errorMessage = 'Você não tem permissão para realizar esta ação.'
            break
          case 404:
            errorMessage = 'Recurso não encontrado.'
            break
          case 422:
            errorMessage = 'Dados inválidos fornecidos.'
            break
          case 429:
            errorMessage = 'Muitas tentativas. Tente novamente mais tarde.'
            break
          case 500:
            errorMessage = 'Erro interno do servidor. Tente novamente mais tarde.'
            break
          case 502:
          case 503:
          case 504:
            errorMessage = 'Serviço temporariamente indisponível. Tente novamente mais tarde.'
            break
        }

        return {
          success: false,
          error: errorMessage,
          status: response.status,
        }
      }

      // Tentar parsear a resposta JSON
      let data: T
      try {
        data = await response.json()
      } catch {
        // Se não conseguir parsear JSON, retornar resposta vazia
        data = {} as T
      }

      return {
        success: true,
        data,
        status: response.status,
      }
    } catch (error) {
      clearTimeout(timeoutId)
      throw error
    }
  } catch (error) {
    let errorMessage = 'Erro de conexão. Verifique sua internet e tente novamente.'

    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        errorMessage = 'Tempo limite da requisição excedido.'
      } else if (error.message.includes('Failed to fetch')) {
        errorMessage = 'Erro de conexão. Verifique se o servidor está funcionando.'
      } else {
        errorMessage = error.message
      }
    }

    console.error('Erro na chamada da API:', {
      url,
      error,
      options: fetchOptions,
    })

    return {
      success: false,
      error: errorMessage,
    }
  }
}

/**
 * Hook para chamadas de API com tratamento automático de toast de erro
 */
export async function apiCallWithToast<T = any>(
  url: string,
  options: RequestOptions = {},
  showSuccessToast = false,
  successMessage = 'Operação realizada com sucesso!'
): Promise<ApiResponse<T>> {
  const result = await safeApiCall<T>(url, options)

  if (!result.success && result.error) {
    toast.error(result.error)
  } else if (result.success && showSuccessToast) {
    toast.success(successMessage)
  }

  return result
}

/**
 * Utilitário para construir URLs com query parameters
 */
export function buildUrl(baseUrl: string, params: Record<string, any> = {}): string {
  const url = new URL(baseUrl, window.location.origin)
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.append(key, String(value))
    }
  })
  
  return url.toString()
}

/**
 * Constantes para endpoints da API
 */
export const API_ENDPOINTS = {
  // Auth
  LOGIN: '/auth/login',
  LOGOUT: '/auth/logout',
  PROFILE: '/auth/profile',
  
  // Admin - Organizations
  ADMIN_ORGANIZATIONS: '/admin/organizations',
  ADMIN_ORGANIZATION: (id: string) => `/admin/organizations/${id}`,
  
  // Admin - Users
  ADMIN_USERS: '/admin/users',
  ADMIN_USER_RESET_PASSWORD: (id: string) => `/admin/users/${id}/reset-password`,
  ADMIN_USER_INSTITUTIONS: (id: string) => `/admin/users/${id}/institutions`,
  
  // Admin - Institutions
  ADMIN_INSTITUTIONS: '/admin/institutions',
  ADMIN_INSTITUTION_MODALITIES: (id: string) => `/admin/institutions/${id}/modalities`,
  
  // Admin - Modalities
  ADMIN_USER_MODALITIES: (userId: string) => `/admin/users/${userId}/modalities`,
  ADMIN_CONTEXTUAL_ROLES: '/admin/contextual-roles',
} as const

/**
 * Configurar interceptador de API para bibliotecas como axios
 */
export function setupApiInterceptor(api: { interceptors: { request: { use: (fn: (config: any) => any) => void }, response: { use: (fn: (response: any) => any, fn2: (error: any) => any) => void } } }) {
  api.interceptors.request.use((config: { headers?: Record<string, string> }) => {
    const token = localStorage.getItem('token')
    if (token && config.headers) {
      config.headers['Authorization'] = `Bearer ${token}`
    }
    return config
  })

  api.interceptors.response.use(
    (response: { data: any; status: number }) => response,
    (error: { response?: { status: number; data?: { message?: string } } }) => {
      if (error.response?.status === 401) {
        localStorage.removeItem('token')
        window.location.href = '/login'
      }
      return Promise.reject(error)
    }
  )
}

/**
 * Base URL da API
 */
export const API_BASE_URL = 'http://localhost:3333'

/**
 * Helper para construir URLs completas da API
 */
export function apiUrl(endpoint: string): string {
  return `${API_BASE_URL}${endpoint}`
}