'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { safeApiCall, apiUrl, API_ENDPOINTS } from '@/lib/api-interceptor'
import { Key } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface User {
  id: string
  name: string
  email: string
}

interface ResetPasswordModalProps {
  user: User | null
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export function ResetPasswordModal({
  user,
  isOpen,
  onClose,
  onSuccess,
}: ResetPasswordModalProps) {
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleResetPassword = async () => {
    if (!user) return

    if (newPassword !== confirmPassword) {
      toast.error('Senhas não coincidem')
      return
    }

    if (newPassword.length < 6) {
      toast.error('Senha deve ter pelo menos 6 caracteres')
      return
    }

    try {
      setLoading(true)
      
      const result = await safeApiCall(
        apiUrl(API_ENDPOINTS.ADMIN_USER_RESET_PASSWORD(user.id)),
        {
          method: 'POST',
          body: JSON.stringify({ newPassword }),
        }
      )

      if (result.success) {
        toast.success(result.data?.message || 'Senha redefinida com sucesso!')
        onSuccess()
        handleClose()
      } else {
        toast.error(result.error || 'Falha ao redefinir senha')
      }
    } catch (error) {
      console.error('Erro ao redefinir senha:', error)
      const errorMessage = error instanceof Error ? error.message : 'Erro ao redefinir senha'
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    setNewPassword('')
    setConfirmPassword('')
    onClose()
  }

  if (!user) return null

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Key className="h-5 w-5" />
            Redefinir Senha
          </DialogTitle>
          <DialogDescription>
            Redefinir senha para <strong>{user.name}</strong> ({user.email})
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="newPassword">Nova Senha</Label>
            <Input
              id="newPassword"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Digite a nova senha"
              disabled={loading}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirmar Senha</Label>
            <Input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirme a nova senha"
              disabled={loading}
            />
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={loading}>
            Cancelar
          </Button>
          <Button 
            onClick={handleResetPassword} 
            disabled={loading || !newPassword || !confirmPassword}
          >
            {loading ? 'Redefinindo...' : 'Redefinir Senha'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}