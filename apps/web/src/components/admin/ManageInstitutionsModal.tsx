'use client'

import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { Building } from 'lucide-react'
import { safeApiCall } from '@/lib/api-interceptor'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'

interface User {
  id: string
  name: string
  email: string
}

interface Institution {
  id: string
  name: string
  slug: string
  domain: string | null
  _count: {
    members: number
    userInstitutions: number
  }
}

interface ManageInstitutionsModalProps {
  user: User | null
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export function ManageInstitutionsModal({
  user,
  isOpen,
  onClose,
  onSuccess,
}: ManageInstitutionsModalProps) {
  const [institutions, setInstitutions] = useState<Institution[]>([])
  const [selectedInstitutions, setSelectedInstitutions] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [loadingInstitutions, setLoadingInstitutions] = useState(false)

  useEffect(() => {
    if (isOpen && user) {
      loadInstitutions()
      loadUserInstitutions()
    }
  }, [isOpen, user])

  const loadInstitutions = async () => {
    try {
      setLoadingInstitutions(true)
      
      const result = await safeApiCall('http://localhost:3333/admin/institutions')
      
      if (result.success) {
        setInstitutions(result.data?.institutions || [])
      } else {
        toast.error(result.error || 'Erro ao carregar instituições')
      }
    } catch (error) {
      console.error('Erro ao carregar instituições:', error)
      toast.error('Erro inesperado ao carregar instituições')
    } finally {
      setLoadingInstitutions(false)
    }
  }

  const loadUserInstitutions = async () => {
    if (!user) return

    try {
      const result = await safeApiCall('http://localhost:3333/admin/users')
      
      if (result.success) {
        const userData = result.data?.users?.find((u: { id: string }) => u.id === user.id)
        
        if (userData?.userInstitutions) {
          const userInstitutionIds = userData.userInstitutions.map(
            (ui: { institutionId: string }) => ui.institutionId
          )
          setSelectedInstitutions(userInstitutionIds)
        }
      }
      // Não mostrar erro aqui pois é opcional
    } catch (error) {
      console.error('Erro ao carregar instituições do usuário:', error)
      // Não mostrar erro aqui pois é opcional
    }
  }

  const handleSaveInstitutions = async () => {
    if (!user) return

    try {
      setLoading(true)
      
      const result = await safeApiCall(
        `http://localhost:3333/admin/users/${user.id}/institutions`,
        {
          method: 'PUT',
          body: JSON.stringify({ institutionIds: selectedInstitutions }),
        }
      )

      if (result.success) {
        toast.success(result.data?.message || 'Instituições atualizadas com sucesso!')
        onSuccess()
        handleClose()
      } else {
        toast.error(result.error || 'Falha ao atualizar instituições')
      }
    } catch (error) {
      console.error('Erro ao atualizar instituições:', error)
      toast.error('Erro inesperado ao atualizar instituições')
    } finally {
      setLoading(false)
    }
  }

  const handleInstitutionToggle = (institutionId: string, checked: boolean) => {
    if (checked) {
      setSelectedInstitutions([...selectedInstitutions, institutionId])
    } else {
      setSelectedInstitutions(
        selectedInstitutions.filter((id) => id !== institutionId)
      )
    }
  }

  const handleClose = () => {
    setSelectedInstitutions([])
    onClose()
  }

  if (!user) return null

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building className="h-5 w-5" />
            Gerenciar Instituições
          </DialogTitle>
          <DialogDescription>
            Selecione as instituições para <strong>{user.name}</strong> ({user.email})
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-4">
          {loadingInstitutions ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-sm text-muted-foreground">
                Carregando instituições...
              </div>
            </div>
          ) : (
            <div className="h-[300px] overflow-y-auto pr-4">
              <div className="space-y-4">
                {institutions.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    Nenhuma instituição encontrada
                  </div>
                ) : (
                  institutions.map((institution) => (
                    <div
                      key={institution.id}
                      className="flex items-start space-x-3 p-3 border rounded-lg hover:bg-muted/50"
                    >
                      <Checkbox
                        id={institution.id}
                        checked={selectedInstitutions.includes(institution.id)}
                        onCheckedChange={(checked) =>
                          handleInstitutionToggle(institution.id, checked as boolean)
                        }
                        disabled={loading}
                      />
                      <div className="flex-1 space-y-1">
                        <Label
                          htmlFor={institution.id}
                          className="text-sm font-medium cursor-pointer"
                        >
                          {institution.name}
                        </Label>
                        <div className="text-xs text-muted-foreground">
                          {institution.domain && (
                            <span>Domínio: {institution.domain} • </span>
                          )}
                          {institution._count.members + institution._count.userInstitutions} membros
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={loading}>
            Cancelar
          </Button>
          <Button 
            onClick={handleSaveInstitutions} 
            disabled={loading || loadingInstitutions}
          >
            {loading ? 'Salvando...' : 'Salvar Alterações'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}