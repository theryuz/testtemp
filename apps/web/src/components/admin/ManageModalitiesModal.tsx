'use client'

import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { Activity } from 'lucide-react'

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

interface Modality {
  id: string
  name: string
  slug: string
  description: string | null
  _count: {
    userModalities: number
  }
}

interface ManageModalitiesModalProps {
  user: User | null
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export function ManageModalitiesModal({
  user,
  isOpen,
  onClose,
  onSuccess,
}: ManageModalitiesModalProps) {
  const [modalities, setModalities] = useState<Modality[]>([])
  const [selectedModalities, setSelectedModalities] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [loadingModalities, setLoadingModalities] = useState(false)

  useEffect(() => {
    if (isOpen && user) {
      loadModalities()
      loadUserModalities()
    }
  }, [isOpen, user])

  const loadModalities = async () => {
    try {
      setLoadingModalities(true)
      const token = localStorage.getItem('token')
      
      if (!token) {
        throw new Error('Token de autenticação não encontrado')
      }

      const response = await fetch('http://localhost:3333/admin/modalities', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        throw new Error('Falha ao carregar modalidades')
      }

      const data = await response.json()
      setModalities(data.modalities || [])
    } catch (error) {
      console.error('Erro ao carregar modalidades:', error)
      const errorMessage = error instanceof Error ? error.message : 'Erro ao carregar modalidades'
      toast.error(errorMessage)
    } finally {
      setLoadingModalities(false)
    }
  }

  const loadUserModalities = async () => {
    if (!user) return

    try {
      const token = localStorage.getItem('token')
      
      if (!token) {
        throw new Error('Token de autenticação não encontrado')
      }

      // Buscar modalidades do usuário através da API de usuários
      const response = await fetch(`http://localhost:3333/admin/users`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        throw new Error('Falha ao carregar dados do usuário')
      }

      const data = await response.json()
      const userData = data.users?.find((u: { id: string }) => u.id === user.id)
      
      if (userData?.userModalities) {
        const userModalityIds = userData.userModalities.map(
          (um: { modalityId: string }) => um.modalityId
        )
        setSelectedModalities(userModalityIds)
      }
    } catch (error) {
      console.error('Erro ao carregar modalidades do usuário:', error)
      // Não mostrar erro aqui pois é opcional
    }
  }

  const handleSaveModalities = async () => {
    if (!user) return

    try {
      setLoading(true)
      const token = localStorage.getItem('token')
      
      if (!token) {
        throw new Error('Token de autenticação não encontrado')
      }

      const response = await fetch(
        `http://localhost:3333/admin/users/${user.id}/modalities`,
        {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ modalityIds: selectedModalities }),
        }
      )

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.message || 'Falha ao atualizar modalidades')
      }

      const result = await response.json()
      toast.success(result.message || 'Modalidades atualizadas com sucesso!')
      onSuccess()
      handleClose()
    } catch (error) {
      console.error('Erro ao atualizar modalidades:', error)
      const errorMessage = error instanceof Error ? error.message : 'Erro ao atualizar modalidades'
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const handleModalityToggle = (modalityId: string, checked: boolean) => {
    if (checked) {
      setSelectedModalities([...selectedModalities, modalityId])
    } else {
      setSelectedModalities(
        selectedModalities.filter((id) => id !== modalityId)
      )
    }
  }

  const handleClose = () => {
    setSelectedModalities([])
    onClose()
  }

  if (!user) return null

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Gerenciar Modalidades
          </DialogTitle>
          <DialogDescription>
            Selecione as modalidades para <strong>{user.name}</strong> ({user.email})
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-4">
          {loadingModalities ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-sm text-muted-foreground">
                Carregando modalidades...
              </div>
            </div>
          ) : (
            <div className="h-[300px] overflow-y-auto pr-4">
              <div className="space-y-4">
                {modalities.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    Nenhuma modalidade encontrada
                  </div>
                ) : (
                  modalities.map((modality) => (
                    <div
                      key={modality.id}
                      className="flex items-start space-x-3 p-3 border rounded-lg hover:bg-muted/50"
                    >
                      <Checkbox
                        id={modality.id}
                        checked={selectedModalities.includes(modality.id)}
                        onCheckedChange={(checked) =>
                          handleModalityToggle(modality.id, checked as boolean)
                        }
                        disabled={loading}
                      />
                      <div className="flex-1 space-y-1">
                        <Label
                          htmlFor={modality.id}
                          className="text-sm font-medium cursor-pointer"
                        >
                          {modality.name}
                        </Label>
                        {modality.description && (
                          <div className="text-xs text-muted-foreground">
                            {modality.description}
                          </div>
                        )}
                        <div className="text-xs text-muted-foreground">
                          {modality._count.userModalities} usuários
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
            onClick={handleSaveModalities} 
            disabled={loading || loadingModalities}
          >
            {loading ? 'Salvando...' : 'Salvar Alterações'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}