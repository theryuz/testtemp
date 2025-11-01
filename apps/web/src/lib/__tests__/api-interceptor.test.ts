import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { safeApiCall, apiCallWithToast, buildUrl, apiUrl } from '../api-interceptor'

// Mock do localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
}
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
})

// Mock do fetch
const fetchMock = vi.fn()
Object.defineProperty(global, 'fetch', {
  value: fetchMock,
})

// Mock do sonner
vi.mock('sonner', () => ({
  toast: {
    error: vi.fn(),
    success: vi.fn(),
  },
}))

describe('api-interceptor', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorageMock.getItem.mockReturnValue('mock-token')
  })

  afterEach(() => {
    vi.clearAllTimers()
  })

  describe('safeApiCall', () => {
    it('should make successful API call', async () => {
      const mockResponse = {
        ok: true,
        status: 200,
        json: vi.fn().mockResolvedValue({ data: 'test' }),
      }
      fetchMock.mockResolvedValue(mockResponse)

      const result = await safeApiCall('/test')

      expect(result).toEqual({
        success: true,
        data: { data: 'test' },
        status: 200,
      })
      expect(fetchMock).toHaveBeenCalledWith('/test', {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer mock-token',
        },
        signal: expect.any(AbortSignal),
      })
    })

    it('should handle API error responses', async () => {
      const mockResponse = {
        ok: false,
        status: 400,
        statusText: 'Bad Request',
        json: vi.fn().mockResolvedValue({ message: 'Invalid data' }),
      }
      fetchMock.mockResolvedValue(mockResponse)

      const result = await safeApiCall('/test')

      expect(result).toEqual({
        success: false,
        error: 'Invalid data',
        status: 400,
      })
    })

    it('should handle 401 unauthorized error', async () => {
      const mockResponse = {
        ok: false,
        status: 401,
        statusText: 'Unauthorized',
        json: vi.fn().mockResolvedValue({}),
      }
      fetchMock.mockResolvedValue(mockResponse)

      const result = await safeApiCall('/test')

      expect(result).toEqual({
        success: false,
        error: 'Sessão expirada. Faça login novamente.',
        status: 401,
      })
    })

    it('should handle 500 internal server error', async () => {
      const mockResponse = {
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
        json: vi.fn().mockResolvedValue({}),
      }
      fetchMock.mockResolvedValue(mockResponse)

      const result = await safeApiCall('/test')

      expect(result).toEqual({
        success: false,
        error: 'Erro interno do servidor. Tente novamente mais tarde.',
        status: 500,
      })
    })

    it('should handle network errors', async () => {
      fetchMock.mockRejectedValue(new Error('Failed to fetch'))

      const result = await safeApiCall('/test')

      expect(result).toEqual({
        success: false,
        error: 'Erro de conexão. Verifique se o servidor está funcionando.',
      })
    })

    it('should handle timeout errors', async () => {
      vi.useFakeTimers()
      
      fetchMock.mockImplementation(() => 
        new Promise((resolve) => {
          setTimeout(() => resolve({
            ok: true,
            json: () => Promise.resolve({})
          }), 15000)
        })
      )

      const resultPromise = safeApiCall('/test', { timeout: 5000 })
      
      vi.advanceTimersByTime(5000)
      
      const result = await resultPromise

      expect(result).toEqual({
        success: false,
        error: 'Tempo limite da requisição excedido.',
      })
      
      vi.useRealTimers()
    })

    it('should work without token', async () => {
      localStorageMock.getItem.mockReturnValue(null)
      
      const mockResponse = {
        ok: true,
        status: 200,
        json: vi.fn().mockResolvedValue({ data: 'test' }),
      }
      fetchMock.mockResolvedValue(mockResponse)

      const result = await safeApiCall('/test')

      expect(result.success).toBe(true)
      expect(fetchMock).toHaveBeenCalledWith('/test', {
        headers: {
          'Content-Type': 'application/json',
        },
        signal: expect.any(AbortSignal),
      })
    })

    it('should handle custom headers', async () => {
      const mockResponse = {
        ok: true,
        status: 200,
        json: vi.fn().mockResolvedValue({ data: 'test' }),
      }
      fetchMock.mockResolvedValue(mockResponse)

      await safeApiCall('/test', {
        headers: {
          'Custom-Header': 'custom-value',
        },
      })

      expect(fetchMock).toHaveBeenCalledWith('/test', {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer mock-token',
          'Custom-Header': 'custom-value',
        },
        signal: expect.any(AbortSignal),
      })
    })
  })

  describe('apiCallWithToast', () => {
    it('should show error toast on failure', async () => {
      const { toast } = await import('sonner')
      
      fetchMock.mockResolvedValue({
        ok: false,
        status: 400,
        statusText: 'Bad Request',
        json: vi.fn().mockResolvedValue({ message: 'Error message' }),
      })

      const result = await apiCallWithToast('/test')

      expect(result.success).toBe(false)
      expect(toast.error).toHaveBeenCalledWith('Error message')
    })

    it('should show success toast when requested', async () => {
      const { toast } = await import('sonner')
      
      fetchMock.mockResolvedValue({
        ok: true,
        status: 200,
        json: vi.fn().mockResolvedValue({ data: 'test' }),
      })

      const result = await apiCallWithToast('/test', {}, true, 'Success!')

      expect(result.success).toBe(true)
      expect(toast.success).toHaveBeenCalledWith('Success!')
    })
  })

  describe('buildUrl', () => {
    it('should build URL with query parameters', () => {
      const url = buildUrl('http://localhost:3333/api/test', {
        page: 1,
        limit: 10,
        search: 'test query',
      })

      expect(url).toBe('http://localhost:3333/api/test?page=1&limit=10&search=test+query')
    })

    it('should ignore null and undefined parameters', () => {
      const url = buildUrl('http://localhost:3333/api/test', {
        page: 1,
        search: null,
        filter: undefined,
        empty: '',
      })

      expect(url).toBe('http://localhost:3333/api/test?page=1')
    })
  })

  describe('apiUrl', () => {
    it('should build complete API URL', () => {
      const url = apiUrl('/admin/organizations')
      expect(url).toBe('http://localhost:3333/admin/organizations')
    })
  })
})