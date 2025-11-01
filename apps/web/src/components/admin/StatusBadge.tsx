"use client"

import React from 'react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  AlertCircle, 
  Pause, 
  Play,
  Archive,
  Eye,
  EyeOff
} from 'lucide-react'

interface StatusConfig {
  label: string
  variant: 'default' | 'secondary' | 'destructive' | 'outline'
  className?: string
  icon?: React.ComponentType<{ className?: string }>
}

type StatusType = 
  | 'active' | 'inactive' | 'pending' | 'approved' | 'rejected'
  | 'published' | 'draft' | 'archived' | 'suspended'
  | 'online' | 'offline' | 'maintenance'
  | 'completed' | 'in_progress' | 'cancelled'
  | 'enabled' | 'disabled' | 'visible' | 'hidden'

const statusConfigs: Record<StatusType, StatusConfig> = {
  // Estados básicos
  active: {
    label: 'Ativo',
    variant: 'default',
    className: 'bg-green-100 text-green-800 border-green-200',
    icon: CheckCircle
  },
  inactive: {
    label: 'Inativo',
    variant: 'secondary',
    className: 'bg-gray-100 text-gray-800 border-gray-200',
    icon: XCircle
  },
  
  // Estados de aprovação
  pending: {
    label: 'Pendente',
    variant: 'outline',
    className: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    icon: Clock
  },
  approved: {
    label: 'Aprovado',
    variant: 'default',
    className: 'bg-green-100 text-green-800 border-green-200',
    icon: CheckCircle
  },
  rejected: {
    label: 'Rejeitado',
    variant: 'destructive',
    className: 'bg-red-100 text-red-800 border-red-200',
    icon: XCircle
  },
  
  // Estados de publicação
  published: {
    label: 'Publicado',
    variant: 'default',
    className: 'bg-blue-100 text-blue-800 border-blue-200',
    icon: Eye
  },
  draft: {
    label: 'Rascunho',
    variant: 'outline',
    className: 'bg-gray-100 text-gray-800 border-gray-200',
    icon: EyeOff
  },
  archived: {
    label: 'Arquivado',
    variant: 'secondary',
    className: 'bg-gray-100 text-gray-600 border-gray-200',
    icon: Archive
  },
  suspended: {
    label: 'Suspenso',
    variant: 'destructive',
    className: 'bg-orange-100 text-orange-800 border-orange-200',
    icon: Pause
  },
  
  // Estados de conexão
  online: {
    label: 'Online',
    variant: 'default',
    className: 'bg-green-100 text-green-800 border-green-200',
    icon: CheckCircle
  },
  offline: {
    label: 'Offline',
    variant: 'secondary',
    className: 'bg-gray-100 text-gray-800 border-gray-200',
    icon: XCircle
  },
  maintenance: {
    label: 'Manutenção',
    variant: 'outline',
    className: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    icon: AlertCircle
  },
  
  // Estados de progresso
  completed: {
    label: 'Concluído',
    variant: 'default',
    className: 'bg-green-100 text-green-800 border-green-200',
    icon: CheckCircle
  },
  in_progress: {
    label: 'Em Andamento',
    variant: 'outline',
    className: 'bg-blue-100 text-blue-800 border-blue-200',
    icon: Play
  },
  cancelled: {
    label: 'Cancelado',
    variant: 'destructive',
    className: 'bg-red-100 text-red-800 border-red-200',
    icon: XCircle
  },
  
  // Estados de habilitação
  enabled: {
    label: 'Habilitado',
    variant: 'default',
    className: 'bg-green-100 text-green-800 border-green-200',
    icon: CheckCircle
  },
  disabled: {
    label: 'Desabilitado',
    variant: 'secondary',
    className: 'bg-gray-100 text-gray-800 border-gray-200',
    icon: XCircle
  },
  
  // Estados de visibilidade
  visible: {
    label: 'Visível',
    variant: 'default',
    className: 'bg-green-100 text-green-800 border-green-200',
    icon: Eye
  },
  hidden: {
    label: 'Oculto',
    variant: 'secondary',
    className: 'bg-gray-100 text-gray-800 border-gray-200',
    icon: EyeOff
  }
}

interface StatusBadgeProps {
  status: StatusType | string
  customConfig?: StatusConfig
  showIcon?: boolean
  size?: 'sm' | 'default' | 'lg'
  className?: string
}

export function StatusBadge({ 
  status, 
  customConfig,
  showIcon = true,
  size = 'default',
  className
}: StatusBadgeProps) {
  const config = customConfig || statusConfigs[status as StatusType]
  
  if (!config) {
    // Fallback para status não mapeados
    return (
      <Badge variant="outline" className={className}>
        {String(status)}
      </Badge>
    )
  }

  const Icon = config.icon
  
  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    default: 'text-sm px-2.5 py-0.5',
    lg: 'text-base px-3 py-1'
  }
  
  const iconSizes = {
    sm: 'h-3 w-3',
    default: 'h-4 w-4',
    lg: 'h-5 w-5'
  }

  return (
    <Badge 
      variant={config.variant}
      className={cn(
        config.className,
        sizeClasses[size],
        'inline-flex items-center gap-1 font-medium',
        className
      )}
    >
      {showIcon && Icon && (
        <Icon className={iconSizes[size]} />
      )}
      {config.label}
    </Badge>
  )
}

// Componente para status customizado
interface CustomStatusBadgeProps {
  label: string
  variant?: 'default' | 'secondary' | 'destructive' | 'outline'
  color?: 'green' | 'red' | 'yellow' | 'blue' | 'gray' | 'orange' | 'purple'
  icon?: React.ComponentType<{ className?: string }>
  showIcon?: boolean
  size?: 'sm' | 'default' | 'lg'
  className?: string
}

export function CustomStatusBadge({
  label,
  variant = 'outline',
  color = 'gray',
  icon,
  showIcon = true,
  size = 'default',
  className
}: CustomStatusBadgeProps) {
  const colorClasses = {
    green: 'bg-green-100 text-green-800 border-green-200',
    red: 'bg-red-100 text-red-800 border-red-200',
    yellow: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    blue: 'bg-blue-100 text-blue-800 border-blue-200',
    gray: 'bg-gray-100 text-gray-800 border-gray-200',
    orange: 'bg-orange-100 text-orange-800 border-orange-200',
    purple: 'bg-purple-100 text-purple-800 border-purple-200'
  }
  
  const config: StatusConfig = {
    label,
    variant,
    className: colorClasses[color],
    icon
  }
  
  return (
    <StatusBadge 
      status="" 
      customConfig={config}
      showIcon={showIcon}
      size={size}
      className={className}
    />
  )
}

// Hook para obter configuração de status
export function useStatusConfig(status: StatusType | string): StatusConfig | null {
  return statusConfigs[status as StatusType] || null
}

// Função para verificar se um status existe
export function isValidStatus(status: string): status is StatusType {
  return status in statusConfigs
}

// Função para obter todos os status disponíveis
export function getAvailableStatuses(): StatusType[] {
  return Object.keys(statusConfigs) as StatusType[]
}

export default StatusBadge