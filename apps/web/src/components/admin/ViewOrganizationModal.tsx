"use client"

import { useState, useEffect, useCallback } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Building,
  Calendar,
  Crown,
  Globe,
  Mail,
  Users,
  Edit,
  X,
  Target,
} from "lucide-react"
import { toast } from "sonner"

interface Modality {
  id: string
  name: string
  description: string | null
}

interface Organization {
  id: string
  name: string
  slug: string
  domain: string | null
  shouldAttachUsersByDomain: boolean
  avatarUrl: string | null
  status: "ACTIVE" | "INACTIVE"
  createdAt: string
  updatedAt: string
  ownerId: string
  owner: {
    id: string
    name: string | null
    email: string
  }
  _count: {
    members: number
    teams: number
  }
}

interface ViewOrganizationModalProps {
  organizationId: string | null
  isOpen: boolean
  onClose: () => void
  onEdit?: (organization: Organization) => void
}

export function ViewOrganizationModal({
  organizationId,
  isOpen,
  onClose,
  onEdit,
}: ViewOrganizationModalProps) {
  const [organization, setOrganization] = useState<Organization | null>(null)
  const [loading, setLoading] = useState(false)
  const [modalities, setModalities] = useState<Modality[]>([])
  const [loadingModalities, setLoadingModalities] = useState(false)

  const loadOrganization = useCallback(async () => {
    if (!organizationId) return

    try {
      setLoading(true)
      const token = localStorage.getItem("token")

      if (!token) {
        throw new Error("Token de autenticação não encontrado")
      }

      const response = await fetch(
        `http://localhost:3333/admin/organizations/${organizationId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(
          errorData.message || `Erro ${response.status}: ${response.statusText}`
        )
      }

      const data = await response.json()
      setOrganization(data.organization)
    } catch (err) {
      console.error("Erro ao carregar organização:", err)
      toast.error("Erro ao carregar detalhes da organização")
    } finally {
      setLoading(false)
    }
  }, [organizationId])

  const loadInstitutionModalities = useCallback(async () => {
    if (!organizationId) return

    try {
      setLoadingModalities(true)
      const token = localStorage.getItem("token")

      if (!token) {
        throw new Error("Token de autenticação não encontrado")
      }

      const response = await fetch(
        `http://localhost:3333/admin/institutions/${organizationId}/modalities`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(
          errorData.message || `Erro ${response.status}: ${response.statusText}`
        )
      }

      const data = await response.json()
      setModalities(data.modalities || [])
    } catch (err) {
      console.error("Erro ao carregar modalidades da instituição:", err)
      toast.error("Erro ao carregar modalidades da instituição")
    } finally {
      setLoadingModalities(false)
    }
  }, [organizationId])

  useEffect(() => {
    if (isOpen && organizationId) {
      loadOrganization()
      loadInstitutionModalities()
    }
  }, [isOpen, organizationId, loadOrganization, loadInstitutionModalities])

  const handleEdit = () => {
    if (organization && onEdit) {
      onEdit(organization)
      onClose()
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Building className="h-6 w-6 text-blue-600" />
              <div>
                <DialogTitle className="text-xl">
                  {loading ? "Carregando..." : organization?.name || "Organização"}
                </DialogTitle>
                <DialogDescription>
                  Detalhes completos da organização
                </DialogDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {organization && onEdit && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleEdit}
                  className="flex items-center gap-2"
                >
                  <Edit className="h-4 w-4" />
                  Editar
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="flex items-center gap-2"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
              <p className="text-sm text-muted-foreground">Carregando detalhes...</p>
            </div>
          </div>
        ) : organization ? (
          <div className="space-y-6">
            {/* Status e Informações Básicas */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building className="h-5 w-5" />
                  Informações Básicas
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Nome
                    </label>
                    <p className="text-sm font-medium">{organization.name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Slug
                    </label>
                    <p className="text-sm font-mono bg-muted px-2 py-1 rounded">
                      {organization.slug}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Status
                    </label>
                    <div>
                      <Badge
                        variant={
                          organization.status === "ACTIVE" ? "default" : "destructive"
                        }
                      >
                        {organization.status === "ACTIVE" ? "Ativa" : "Inativa"}
                      </Badge>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Domínio
                    </label>
                    <p className="text-sm">
                      {organization.domain ? (
                        <span className="flex items-center gap-1">
                          <Globe className="h-4 w-4" />
                          {organization.domain}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">Sem domínio</span>
                      )}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Proprietário */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Crown className="h-5 w-5 text-yellow-500" />
                  Proprietário
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <Crown className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium">
                      {organization.owner.name || "Sem nome"}
                    </p>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <Mail className="h-4 w-4" />
                      {organization.owner.email}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Estatísticas */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Estatísticas
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">
                      {organization._count.members}
                    </div>
                    <div className="text-sm text-muted-foreground">Membros</div>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">
                      {organization._count.teams}
                    </div>
                    <div className="text-sm text-muted-foreground">Turmas</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Configurações */}
            <Card>
              <CardHeader>
                <CardTitle>Configurações</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Anexar usuários por domínio</p>
                      <p className="text-sm text-muted-foreground">
                        Usuários com email do domínio são automaticamente adicionados
                      </p>
                    </div>
                    <Badge variant={organization.shouldAttachUsersByDomain ? "default" : "secondary"}>
                      {organization.shouldAttachUsersByDomain ? "Ativado" : "Desativado"}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Modalidades */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Modalidades Oferecidas
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loadingModalities ? (
                  <div className="flex items-center justify-center py-4">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600 mr-2"></div>
                    <span className="text-sm text-muted-foreground">Carregando modalidades...</span>
                  </div>
                ) : modalities.length === 0 ? (
                  <div className="text-center py-6">
                    <Target className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">
                      Esta instituição não oferece nenhuma modalidade
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {modalities.map((modality) => (
                        <div
                          key={modality.id}
                          className="flex items-center gap-3 p-3 border rounded-lg bg-muted/30"
                        >
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                            <Target className="h-4 w-4 text-blue-600" />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-sm">{modality.name}</p>
                            {modality.description && (
                              <p className="text-xs text-muted-foreground mt-1">
                                {modality.description}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                      <p className="text-xs text-blue-700">
                        <strong>Total de modalidades:</strong> {modalities.length}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Datas */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Histórico
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Criado em
                    </label>
                    <p className="text-sm">
                      {new Date(organization.createdAt).toLocaleString("pt-BR")}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Última atualização
                    </label>
                    <p className="text-sm">
                      {new Date(organization.updatedAt).toLocaleString("pt-BR")}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-muted-foreground">Organização não encontrada</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

export default ViewOrganizationModal