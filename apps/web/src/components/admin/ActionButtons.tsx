"use client"

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { 
  MoreHorizontal, 
  Edit, 
  Trash2, 
  Eye, 
  Copy, 
  Download, 
  Share, 
  Archive,
  RotateCcw,
  CheckCircle,
  XCircle,
  Loader2
} from 'lucide-react'
import { toast } from 'sonner'

interface ActionItem {
  key: string
  label: string
  icon?: React.ComponentType<{ className?: string }>
  variant?: 'default' | 'destructive' | 'outline' | 'secondary'
  onClick: () => void | Promise<void>
  disabled?: boolean
  requiresConfirmation?: boolean
  confirmationTitle?: string
  confirmationDescription?: string
  loading?: boolean
}

interface ActionButtonsProps {
  actions: ActionItem[]
  size?: 'sm' | 'default' | 'lg'
  variant?: 'dropdown' | 'inline'
  className?: string
}

export function ActionButtons({ 
  actions = [], 
  size = 'sm', 
  variant = 'dropdown',
  className = ''
}: ActionButtonsProps) {
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean
    action?: ActionItem
  }>({ isOpen: false })
  const [loadingActions, setLoadingActions] = useState<Set<string>>(new Set())

  const handleAction = async (action: ActionItem) => {
    if (action.requiresConfirmation) {
      setConfirmDialog({ isOpen: true, action })
      return
    }

    await executeAction(action)
  }

  const executeAction = async (action: ActionItem) => {
    if (action.disabled) return

    setLoadingActions(prev => new Set(prev).add(action.key))
    
    try {
      await action.onClick()
    } catch (error) {
      console.error(`Erro ao executar ação ${action.key}:`, error)
      toast.error(`Erro ao executar ${action.label.toLowerCase()}`)
    } finally {
      setLoadingActions(prev => {
        const newSet = new Set(prev)
        newSet.delete(action.key)
        return newSet
      })
    }
  }

  const handleConfirm = async () => {
    if (confirmDialog.action) {
      await executeAction(confirmDialog.action)
    }
    setConfirmDialog({ isOpen: false })
  }

  const renderActionButton = (action: ActionItem) => {
    const Icon = action.icon
    const isLoading = loadingActions.has(action.key) || action.loading
    
    return (
      <Button
        key={action.key}
        variant={action.variant || 'outline'}
        size={size}
        onClick={() => handleAction(action)}
        disabled={action.disabled || isLoading}
        className={className}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
        ) : (
          Icon && <Icon className="h-4 w-4 mr-2" />
        )}
        {action.label}
      </Button>
    )
  }

  const renderDropdownItem = (action: ActionItem) => {
    const Icon = action.icon
    const isLoading = loadingActions.has(action.key) || action.loading
    
    return (
      <DropdownMenuItem
        key={action.key}
        onClick={() => handleAction(action)}
        disabled={action.disabled || isLoading}
        className={action.variant === 'destructive' ? 'text-red-600 focus:text-red-600' : ''}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
        ) : (
          Icon && <Icon className="h-4 w-4 mr-2" />
        )}
        {action.label}
      </DropdownMenuItem>
    )
  }

  // Verificação de segurança para actions
  if (!actions || !Array.isArray(actions) || actions.length === 0) {
    return null
  }

  if (variant === 'inline') {
    return (
      <div className="flex items-center space-x-2">
        {actions.map((action) => renderActionButton(action))}
        
        <AlertDialog 
          open={confirmDialog.isOpen} 
          onOpenChange={(open) => setConfirmDialog({ isOpen: open })}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {confirmDialog.action?.confirmationTitle || 'Confirmar ação'}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {confirmDialog.action?.confirmationDescription || 
                 `Tem certeza que deseja ${confirmDialog.action?.label.toLowerCase()}?`}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction onClick={handleConfirm}>
                Confirmar
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    )
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Abrir menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Ações</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {actions.map((action) => renderDropdownItem(action))}
        </DropdownMenuContent>
      </DropdownMenu>
      
      <AlertDialog 
        open={confirmDialog.isOpen} 
        onOpenChange={(open) => setConfirmDialog({ isOpen: open })}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmDialog.action?.confirmationTitle || 'Confirmar ação'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmDialog.action?.confirmationDescription || 
               `Tem certeza que deseja ${confirmDialog.action?.label.toLowerCase()}?`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleConfirm}
              className={confirmDialog.action?.variant === 'destructive' ? 'bg-red-600 hover:bg-red-700' : ''}
            >
              Confirmar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

// Ações pré-definidas comuns
export const createCommonActions = {
  view: (onClick: () => void): ActionItem => ({
    key: 'view',
    label: 'Visualizar',
    icon: Eye,
    onClick
  }),
  
  edit: (onClick: () => void): ActionItem => ({
    key: 'edit',
    label: 'Editar',
    icon: Edit,
    onClick
  }),
  
  delete: (onClick: () => void, confirmationDescription?: string): ActionItem => ({
    key: 'delete',
    label: 'Excluir',
    icon: Trash2,
    variant: 'destructive' as const,
    onClick,
    requiresConfirmation: true,
    confirmationTitle: 'Excluir item',
    confirmationDescription: confirmationDescription || 'Esta ação não pode ser desfeita.'
  }),
  
  duplicate: (onClick: () => void): ActionItem => ({
    key: 'duplicate',
    label: 'Duplicar',
    icon: Copy,
    onClick
  }),
  
  download: (onClick: () => void): ActionItem => ({
    key: 'download',
    label: 'Download',
    icon: Download,
    onClick
  }),
  
  share: (onClick: () => void): ActionItem => ({
    key: 'share',
    label: 'Compartilhar',
    icon: Share,
    onClick
  }),
  
  archive: (onClick: () => void): ActionItem => ({
    key: 'archive',
    label: 'Arquivar',
    icon: Archive,
    onClick,
    requiresConfirmation: true,
    confirmationTitle: 'Arquivar item',
    confirmationDescription: 'O item será movido para o arquivo.'
  }),
  
  restore: (onClick: () => void): ActionItem => ({
    key: 'restore',
    label: 'Restaurar',
    icon: RotateCcw,
    onClick
  }),
  
  activate: (onClick: () => void): ActionItem => ({
    key: 'activate',
    label: 'Ativar',
    icon: CheckCircle,
    onClick
  }),
  
  deactivate: (onClick: () => void): ActionItem => ({
    key: 'deactivate',
    label: 'Desativar',
    icon: XCircle,
    onClick,
    requiresConfirmation: true,
    confirmationTitle: 'Desativar item',
    confirmationDescription: 'O item será desativado e não ficará mais disponível.'
  })
}

export default ActionButtons