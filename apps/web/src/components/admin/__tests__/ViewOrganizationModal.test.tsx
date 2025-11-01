import { render, screen, waitFor } from '@testing-library/react'
import { vi, describe, it, expect, beforeEach } from 'vitest'
import { ViewOrganizationModal } from '../ViewOrganizationModal'
import * as apiInterceptor from '@/lib/api-interceptor'

// Mock do interceptador de API
vi.mock('@/lib/api-interceptor', () => ({
  safeApiCall: vi.fn(),
  apiUrl: vi.fn((endpoint) => `http://localhost:3333${endpoint}`),
  API_ENDPOINTS: {
    ADMIN_ORGANIZATION: (id: string) => `/admin/organizations/${id}`,
    ADMIN_INSTITUTION_MODALITIES: (id: string) => `/admin/institutions/${id}/modalities`,
  },
}))

// Mock do sonner
vi.mock('sonner', () => ({
  toast: {
    error: vi.fn(),
    success: vi.fn(),
  },
}))

const mockOrganization = {
  id: '123',
  name: 'Test Organization',
  slug: 'test-org',
  domain: null,
  shouldAttachUsersByDomain: false,
  avatarUrl: null,
  status: 'ACTIVE' as const,
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
  ownerId: '456',
  owner: {
    id: '456',
    name: 'Test Owner',
    email: 'owner@test.com',
  },
  _count: {
    members: 5,
    Team: 2,
  },
}

const mockModalities = [
  {
    id: '1',
    name: 'Karate',
    description: 'Traditional martial art',
  },
  {
    id: '2',
    name: 'Judo',
    description: 'Gentle way',
  },
]

const defaultProps = {
  organizationId: '123',
  isOpen: true,
  onClose: vi.fn(),
  onEdit: vi.fn(),
}

describe('ViewOrganizationModal', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should render loading state initially', () => {
    // Mock API call to return pending promise
    vi.mocked(apiInterceptor.safeApiCall).mockImplementation(() => new Promise(() => {}))

    render(<ViewOrganizationModal {...defaultProps} />)

    expect(screen.getByText('Carregando...')).toBeInTheDocument()
    expect(screen.getByText('Carregando detalhes...')).toBeInTheDocument()
  })

  it('should render organization details when loaded successfully', async () => {
    // Mock successful API calls
    vi.mocked(apiInterceptor.safeApiCall)
      .mockResolvedValueOnce({
        success: true,
        data: { organization: mockOrganization },
      })
      .mockResolvedValueOnce({
        success: true,
        data: { modalities: mockModalities },
      })

    render(<ViewOrganizationModal {...defaultProps} />)

    await waitFor(() => {
      expect(screen.getByText('Test Organization')).toBeInTheDocument()
    })

    expect(screen.getByText('test-org')).toBeInTheDocument()
    expect(screen.getByText('Ativa')).toBeInTheDocument()
    expect(screen.getByText('Test Owner')).toBeInTheDocument()
    expect(screen.getByText('owner@test.com')).toBeInTheDocument()
    expect(screen.getByText('5')).toBeInTheDocument() // members count
    expect(screen.getByText('2')).toBeInTheDocument() // teams count
  })

  it('should handle API error gracefully', async () => {
    const { toast } = await import('sonner')
    
    // Mock failed API call
    vi.mocked(apiInterceptor.safeApiCall).mockResolvedValue({
      success: false,
      error: 'Failed to load organization',
    })

    render(<ViewOrganizationModal {...defaultProps} />)

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Failed to load organization')
    })
  })

  it('should not make API calls when organizationId is null', () => {
    render(<ViewOrganizationModal {...defaultProps} organizationId={null} />)

    expect(apiInterceptor.safeApiCall).not.toHaveBeenCalled()
  })

  it('should not make API calls when modal is closed', () => {
    render(<ViewOrganizationModal {...defaultProps} isOpen={false} />)

    expect(apiInterceptor.safeApiCall).not.toHaveBeenCalled()
  })

  it('should call onEdit when edit button is clicked', async () => {
    // Mock successful API calls
    vi.mocked(apiInterceptor.safeApiCall)
      .mockResolvedValueOnce({
        success: true,
        data: { organization: mockOrganization },
      })
      .mockResolvedValueOnce({
        success: true,
        data: { modalities: mockModalities },
      })

    render(<ViewOrganizationModal {...defaultProps} />)

    await waitFor(() => {
      expect(screen.getByText('Test Organization')).toBeInTheDocument()
    })

    const editButton = screen.getByRole('button', { name: /editar/i })
    editButton.click()

    expect(defaultProps.onEdit).toHaveBeenCalledWith(mockOrganization)
    expect(defaultProps.onClose).toHaveBeenCalled()
  })

  it('should render modalities when loaded', async () => {
    // Mock successful API calls
    vi.mocked(apiInterceptor.safeApiCall)
      .mockResolvedValueOnce({
        success: true,
        data: { organization: mockOrganization },
      })
      .mockResolvedValueOnce({
        success: true,
        data: { modalities: mockModalities },
      })

    render(<ViewOrganizationModal {...defaultProps} />)

    await waitFor(() => {
      expect(screen.getByText('Karate')).toBeInTheDocument()
    })

    expect(screen.getByText('Judo')).toBeInTheDocument()
    expect(screen.getByText('Traditional martial art')).toBeInTheDocument()
    expect(screen.getByText('Gentle way')).toBeInTheDocument()
  })
})