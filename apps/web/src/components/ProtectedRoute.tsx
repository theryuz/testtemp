'use client'

import React from 'react'
import { usePermissions } from '@/hooks/usePermissions'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Shield, AlertTriangle } from 'lucide-react'

type UserRole = 'GODADMIN' | 'OWNER' | 'ADMIN' | 'INSTRUCTOR' | 'FINANCIAL' | 'STUDENT'

interface ProtectedRouteProps {
  children: React.ReactNode
  requiredRoles: UserRole[]
  requiresModality?: boolean
  requiresInstitution?: boolean
  fallback?: React.ReactNode
}

export function ProtectedRoute({
  children,
  requiredRoles,
  requiresModality = false,
  requiresInstitution = false,
  fallback
}: ProtectedRouteProps) {
  const { hasPermission, currentRole } = usePermissions()

  const hasAccess = hasPermission({
    roles: requiredRoles,
    requiresModality,
    requiresInstitution
  })

  if (!hasAccess) {
    if (fallback) {
      return <>{fallback}</>
    }

    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <Shield className="h-6 w-6 text-red-600" />
            </div>
            <CardTitle className="text-xl font-semibold text-gray-900">
              Acesso Negado
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <div className="flex items-center justify-center gap-2 text-amber-600 bg-amber-50 p-3 rounded-lg">
              <AlertTriangle className="h-5 w-5" />
              <span className="text-sm font-medium">
                Você não tem permissão para acessar esta página
              </span>
            </div>
            
            <div className="text-sm text-gray-600 space-y-2">
              <p><strong>Seu papel atual:</strong> {currentRole}</p>
              <p><strong>Papéis necessários:</strong> {requiredRoles.join(', ')}</p>
              {requiresModality && (
                <p className="text-amber-600">
                  <strong>Atenção:</strong> Esta página requer uma modalidade selecionada
                </p>
              )}
              {requiresInstitution && (
                <p className="text-amber-600">
                  <strong>Atenção:</strong> Esta página requer uma instituição selecionada
                </p>
              )}
            </div>

            <div className="pt-4 border-t border-gray-200">
              <p className="text-xs text-gray-500">
                Entre em contato com o administrador se você acredita que deveria ter acesso a esta funcionalidade.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return <>{children}</>
}

// Componentes de conveniência para casos comuns
export function InstructorRoute({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute 
      requiredRoles={['INSTRUCTOR', 'ADMIN', 'OWNER']} 
      requiresInstitution={true}
    >
      {children}
    </ProtectedRoute>
  )
}

export function AdminRoute({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute 
      requiredRoles={['ADMIN', 'OWNER']} 
      requiresInstitution={true}
    >
      {children}
    </ProtectedRoute>
  )
}

export function OwnerRoute({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute 
      requiredRoles={['OWNER']} 
      requiresInstitution={true}
    >
      {children}
    </ProtectedRoute>
  )
}

export function GodAdminRoute({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute requiredRoles={['GODADMIN']}>
      {children}
    </ProtectedRoute>
  )
}

export function StudentRoute({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute 
      requiredRoles={['STUDENT', 'INSTRUCTOR', 'ADMIN', 'OWNER']} 
      requiresModality={true}
    >
      {children}
    </ProtectedRoute>
  )
}