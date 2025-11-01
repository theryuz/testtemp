"use client"

import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Building,
  Save,
  X,
  Globe,
  Settings,
  AlertCircle,
  Target,
} from "lucide-react"
import { toast } from "sonner"
import { safeApiCall, apiUrl, API_ENDPOINTS } from "@/lib/api-interceptor"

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

interface EditOrganizationModalProps {
  organization: Organization | null
  isOpen: boolean
  onClose: () => void
  onSave: () => void
}

interface FormData {
  name: string
  slug: string
  domain: string
  shouldAttachUsersByDomain: boolean
  status: "ACTIVE" | "INACTIVE"
  modalityIds: string[]
}

export function EditOrganizationModal({
  organization,
  isOpen,
  onClose,
  onSave,
}: EditOrganizationModalProps) {
  const [formData, setFormData] = useState<FormData>({
    name: "",
    slug: "",
    domain: "",
    shouldAttachUsersByDomain: false,
    status: "ACTIVE",
    modalityIds: [],
  })
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Partial<FormData>>({})
  const [availableModalities, setAvailableModalities] = useState<Modality[]>([])
  const [loadingModalities, setLoadingModalities] = useState(false)

  useEffect(() => {
    if (organization && isOpen) {
      setFormData({
        name: organization.name,
        slug: organization.slug,
        domain: organization.domain || "",
        shouldAttachUsersByDomain: organization.shouldAttachUsersByDomain,
        status: organization.status,
        modalityIds: [],
      })
      setErrors({})
      loadAvailableModalities()
      loadInstitutionModalities(organization.id)
    }
  }, [organization, isOpen])

  const loadAvailableModalities = async () => {
    try {
      setLoadingModalities(true)
      const token = localStorage.getItem("token")
      
      if (!token) {
        throw new Error("Token de autenticação não encontrado")
      }

      const response = await fetch(
        "http://localhost:3333/admin/modalities/available",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      if (!response.ok) {
        throw new Error("Erro ao carregar modalidades")
      }

      const data = await response.json()
      setAvailableModalities(data.modalities || [])
    } catch (err) {
      console.error("Erro ao carregar modalidades:", err)
      toast.error("Erro ao carregar modalidades disponíveis")
    } finally {
      setLoadingModalities(false)
    }
  }

  const loadInstitutionModalities = async (institutionId: string) => {
    try {
      const token = localStorage.getItem("token")
      
      if (!token) {
        throw new Error("Token de autenticação não encontrado")
      }

      const response = await fetch(
        `http://localhost:3333/admin/institutions/${institutionId}/modalities`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      if (!response.ok) {
        throw new Error("Erro ao carregar modalidades da instituição")
      }

      const data = await response.json()
      const modalityIds = data.modalities?.map((m: any) => m.id) || []
      
      setFormData(prev => ({
        ...prev,
        modalityIds
      }))
    } catch (err) {
      console.error("Erro ao carregar modalidades da instituição:", err)
      toast.error("Erro ao carregar modalidades da instituição")
    }
  }

  const validateForm = (): boolean => {
    const newErrors: Partial<FormData> = {}

    if (!formData.name.trim()) {
      newErrors.name = "Nome é obrigatório"
    }

    if (!formData.slug.trim()) {
      newErrors.slug = "Slug é obrigatório"
    } else if (!/^[a-z0-9-]+$/.test(formData.slug)) {
      newErrors.slug = "Slug deve conter apenas letras minúsculas, números e hífens"
    }

    if (formData.domain && !/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(formData.domain)) {
      newErrors.domain = "Formato de domínio inválido"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSave = async () => {
    if (!organization || !validateForm()) return

    try {
      setLoading(true)
      
      const updateData = {
        name: formData.name.trim(),
        slug: formData.slug.trim(),
        domain: formData.domain.trim() || null,
        shouldAttachUsersByDomain: formData.shouldAttachUsersByDomain,
        status: formData.status,
      }

      // Atualizar modalidades da instituição
      const modalitiesResult = await safeApiCall(
        apiUrl(API_ENDPOINTS.ADMIN_INSTITUTION_MODALITIES(organization.id)),
        {
          method: "PUT",
          body: JSON.stringify({ modalityIds: formData.modalityIds }),
        }
      )

      if (!modalitiesResult.success) {
        throw new Error(modalitiesResult.error || "Erro ao atualizar modalidades")
      }

      // Atualizar organização
      const organizationResult = await safeApiCall(
        apiUrl(API_ENDPOINTS.ADMIN_ORGANIZATION(organization.id)),
        {
          method: "PUT",
          body: JSON.stringify(updateData),
        }
      )

      if (!organizationResult.success) {
        throw new Error(organizationResult.error || "Erro ao atualizar organização")
      }

      toast.success("Organização atualizada com sucesso!")
      onSave()
      onClose()
    } catch (err) {
      console.error("Erro ao atualizar organização:", err)
      toast.error(
        err instanceof Error ? err.message : "Erro ao atualizar organização"
      )
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: keyof FormData, value: string | boolean | string[]) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    // Limpar erro do campo quando o usuário começar a digitar
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  const handleModalityToggle = (modalityId: string, checked: boolean) => {
    if (checked) {
      setFormData(prev => ({
        ...prev,
        modalityIds: [...prev.modalityIds, modalityId]
      }))
    } else {
      setFormData(prev => ({
        ...prev,
        modalityIds: prev.modalityIds.filter(id => id !== modalityId)
      }))
    }
  }

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .trim()
  }

  const handleNameChange = (value: string) => {
    handleInputChange("name", value)
    // Auto-gerar slug se estiver vazio ou se for igual ao slug gerado do nome anterior
    if (!formData.slug || formData.slug === generateSlug(formData.name)) {
      handleInputChange("slug", generateSlug(value))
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
                  Editar Organização
                </DialogTitle>
                <DialogDescription>
                  Atualize as informações da organização
                </DialogDescription>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="flex items-center gap-2"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        {organization && (
          <div className="space-y-6">
            {/* Informações Básicas */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building className="h-5 w-5" />
                  Informações Básicas
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nome *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => handleNameChange(e.target.value)}
                      placeholder="Nome da organização"
                      className={errors.name ? "border-red-500" : ""}
                    />
                    {errors.name && (
                      <p className="text-sm text-red-500 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="slug">Slug *</Label>
                    <Input
                      id="slug"
                      value={formData.slug}
                      onChange={(e) => handleInputChange("slug", e.target.value)}
                      placeholder="slug-da-organizacao"
                      className={errors.slug ? "border-red-500" : ""}
                    />
                    {errors.slug && (
                      <p className="text-sm text-red-500 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {errors.slug}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="domain">Domínio</Label>
                    <div className="relative">
                      <Globe className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="domain"
                        value={formData.domain}
                        onChange={(e) => handleInputChange("domain", e.target.value)}
                        placeholder="exemplo.com"
                        className={`pl-10 ${errors.domain ? "border-red-500" : ""}`}
                      />
                    </div>
                    {errors.domain && (
                      <p className="text-sm text-red-500 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {errors.domain}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <Select
                      value={formData.status}
                      onValueChange={(value: "ACTIVE" | "INACTIVE") =>
                        handleInputChange("status", value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ACTIVE">Ativa</SelectItem>
                        <SelectItem value="INACTIVE">Inativa</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Configurações */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Configurações
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label htmlFor="attach-users">Anexar usuários por domínio</Label>
                    <p className="text-sm text-muted-foreground">
                      Usuários com email do domínio são automaticamente adicionados
                    </p>
                  </div>
                  <Switch
                    id="attach-users"
                    checked={formData.shouldAttachUsersByDomain}
                    onCheckedChange={(checked) =>
                      handleInputChange("shouldAttachUsersByDomain", checked)
                    }
                  />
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
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                    <span className="ml-2 text-sm text-muted-foreground">Carregando modalidades...</span>
                  </div>
                ) : availableModalities.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-4">
                    Nenhuma modalidade disponível
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {availableModalities.map((modality) => (
                      <div
                        key={modality.id}
                        className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                      >
                        <Checkbox
                          id={`modality-${modality.id}`}
                          checked={formData.modalityIds.includes(modality.id)}
                          onCheckedChange={(checked) =>
                            handleModalityToggle(modality.id, checked as boolean)
                          }
                          disabled={loading}
                        />
                        <div className="flex-1">
                          <Label
                            htmlFor={`modality-${modality.id}`}
                            className="text-sm font-medium cursor-pointer"
                          >
                            {modality.name}
                          </Label>
                          {modality.description && (
                            <p className="text-xs text-muted-foreground mt-1">
                              {modality.description}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <div className="mt-4 p-3 bg-muted/30 rounded-lg">
                  <p className="text-xs text-muted-foreground">
                    <strong>Modalidades selecionadas:</strong> {formData.modalityIds.length}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Separator />

            {/* Botões de Ação */}
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={onClose} disabled={loading}>
                Cancelar
              </Button>
              <Button
                onClick={handleSave}
                disabled={loading}
                className="flex items-center gap-2"
              >
                {loading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                ) : (
                  <Save className="h-4 w-4" />
                )}
                {loading ? "Salvando..." : "Salvar Alterações"}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

export default EditOrganizationModal