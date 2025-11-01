"use client"

import React from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { 
  Calendar, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Globe, 
  Edit, 
  Trash2, 
  Eye,
  Clock
} from 'lucide-react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

interface DetailField {
  key: string
  label: string
  type?: 'text' | 'email' | 'phone' | 'url' | 'date' | 'datetime' | 'badge' | 'boolean' | 'number'
  render?: (value: any, item: any) => React.ReactNode
  icon?: React.ComponentType<{ className?: string }>
}

interface DetailSection {
  title: string
  description?: string
  fields: DetailField[]
}

interface DetailViewProps<T> {
  data: T
  title: string
  subtitle?: string
  sections: DetailSection[]
  actions?: {
    onEdit?: () => void
    onDelete?: () => void
    onView?: () => void
    custom?: Array<{
      label: string
      icon?: React.ComponentType<{ className?: string }>
      onClick: () => void
      variant?: 'default' | 'destructive' | 'outline' | 'secondary'
    }>
  }
  loading?: boolean
}

export function DetailView<T extends Record<string, any>>({
  data,
  title,
  subtitle,
  sections,
  actions,
  loading = false
}: DetailViewProps<T>) {
  const formatValue = (field: DetailField, value: any): React.ReactNode => {
    if (field.render) {
      return field.render(value, data)
    }

    if (value === null || value === undefined || value === '') {
      return <span className="text-muted-foreground italic">Não informado</span>
    }

    switch (field.type) {
      case 'email':
        return (
          <a 
            href={`mailto:${value}`} 
            className="text-blue-600 hover:underline flex items-center"
          >
            <Mail className="h-4 w-4 mr-1" />
            {value}
          </a>
        )

      case 'phone':
        return (
          <a 
            href={`tel:${value}`} 
            className="text-blue-600 hover:underline flex items-center"
          >
            <Phone className="h-4 w-4 mr-1" />
            {value}
          </a>
        )

      case 'url':
        return (
          <a 
            href={value} 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline flex items-center"
          >
            <Globe className="h-4 w-4 mr-1" />
            {value}
          </a>
        )

      case 'date':
        try {
          const date = new Date(value)
          return (
            <span className="flex items-center">
              <Calendar className="h-4 w-4 mr-1" />
              {format(date, 'dd/MM/yyyy', { locale: ptBR })}
            </span>
          )
        } catch {
          return value
        }

      case 'datetime':
        try {
          const date = new Date(value)
          return (
            <span className="flex items-center">
              <Clock className="h-4 w-4 mr-1" />
              {format(date, 'dd/MM/yyyy HH:mm', { locale: ptBR })}
            </span>
          )
        } catch {
          return value
        }

      case 'boolean':
        return (
          <Badge variant={value ? 'default' : 'secondary'}>
            {value ? 'Sim' : 'Não'}
          </Badge>
        )

      case 'badge':
        return (
          <Badge variant="outline">
            {value}
          </Badge>
        )

      case 'number':
        return (
          <span className="font-mono">
            {typeof value === 'number' ? value.toLocaleString('pt-BR') : value}
          </span>
        )

      default:
        return String(value)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-muted rounded w-1/3 mb-2"></div>
          <div className="h-4 bg-muted rounded w-1/2"></div>
        </div>
        
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader>
              <div className="h-6 bg-muted rounded w-1/4"></div>
            </CardHeader>
            <CardContent className="space-y-4">
              {[1, 2, 3].map((j) => (
                <div key={j} className="space-y-2">
                  <div className="h-4 bg-muted rounded w-1/6"></div>
                  <div className="h-4 bg-muted rounded w-1/3"></div>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
          {subtitle && (
            <p className="text-muted-foreground mt-1">{subtitle}</p>
          )}
        </div>
        
        {/* Ações */}
        {actions && (
          <div className="flex items-center space-x-2">
            {actions.onView && (
              <Button variant="outline" onClick={actions.onView}>
                <Eye className="h-4 w-4 mr-2" />
                Visualizar
              </Button>
            )}
            
            {actions.onEdit && (
              <Button variant="outline" onClick={actions.onEdit}>
                <Edit className="h-4 w-4 mr-2" />
                Editar
              </Button>
            )}
            
            {actions.custom?.map((action, index) => {
              const Icon = action.icon
              return (
                <Button
                  key={index}
                  variant={action.variant || 'outline'}
                  onClick={action.onClick}
                >
                  {Icon && <Icon className="h-4 w-4 mr-2" />}
                  {action.label}
                </Button>
              )
            })}
            
            {actions.onDelete && (
              <Button variant="destructive" onClick={actions.onDelete}>
                <Trash2 className="h-4 w-4 mr-2" />
                Excluir
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Seções */}
      <div className="grid gap-6">
        {sections.map((section, sectionIndex) => (
          <Card key={sectionIndex}>
            <CardHeader>
              <CardTitle className="flex items-center">
                {section.title}
              </CardTitle>
              {section.description && (
                <CardDescription>{section.description}</CardDescription>
              )}
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                {section.fields.map((field, fieldIndex) => {
                  const Icon = field.icon
                  const value = data[field.key]
                  
                  return (
                    <div key={fieldIndex} className="space-y-1">
                      <div className="flex items-center text-sm font-medium text-muted-foreground">
                        {Icon && <Icon className="h-4 w-4 mr-1" />}
                        {field.label}
                      </div>
                      <div className="text-sm">
                        {formatValue(field, value)}
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

// Componente para exibir detalhes em modal
export function DetailModal<T extends Record<string, any>>({
  isOpen,
  onClose,
  ...props
}: DetailViewProps<T> & {
  isOpen: boolean
  onClose: () => void
}) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DetailView {...props} />
      </DialogContent>
    </Dialog>
  )
}

// Importações necessárias para o modal
import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog'

export default DetailView