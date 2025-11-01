"use client"

import React, { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { Plus, Trash2, Building, Activity, Shield } from 'lucide-react'

interface User {
  id: string
  name: string
  email: string
}

interface ContextualRole {
  id?: string
  institutionId: string
  modalityId: string
  role: 'OWNER' | 'ADMIN' | 'INSTRUCTOR' | 'STUDENT' | 'FINANCIAL'
  institution?: {
    id: string
    name: string
  }
  modality?: {
    id: string
    name: string
  }
}

interface InstitutionModalityCombination {
  institutionId: string
  institutionName: string
  modalityId: string
  modalityName: string
}

interface ManageContextualRolesModalProps {
  user: User | null
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

const roleLabels = {
  OWNER: 'Proprietário',
  ADMIN: 'Administrador',
  INSTRUCTOR: 'Instrutor',
  STUDENT: 'Aluno',
  FINANCIAL: 'Financeiro'
}

const roleColors = {
  OWNER: 'purple' as const,
  ADMIN: 'blue' as const,
  INSTRUCTOR: 'green' as const,
  STUDENT: 'gray' as const,
  FINANCIAL: 'orange' as const
}

export function ManageContextualRolesModal({
  user,
  isOpen,
  onClose,
  onSuccess
}: ManageContextualRolesModalProps) {
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [roles, setRoles] = useState<ContextualRole[]>([])
  const [combinations, setCombinations] = useState<InstitutionModalityCombination[]>([])
  const [newRole, setNewRole] = useState<Partial<ContextualRole>>({})

  // Carregar dados quando o modal abrir
  useEffect(() => {
    if (isOpen && user) {
      loadUserRoles()
      loadCombinations()
    }
  }, [isOpen, user])

  const loadUserRoles = async () => {
    if (!user) return

    try {
      setLoading(true)
      const token = localStorage.getItem('token')
      
      if (!token) {
        toast.error('Token de autenticação não encontrado')
        return
      }

      const response = await fetch(`http://localhost:3333/admin/users/${user.id}/contextual-roles`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error(`Erro ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      setRoles(data.roles || [])
    } catch (error) {
      console.error('Erro ao carregar funções contextuais:', error)
      toast.error('Erro ao carregar funções contextuais do usuário')
    } finally {
      setLoading(false)
    }
  }

  const loadCombinations = async () => {
    try {
      console.log('🔍 [DEBUG] Iniciando carregamento de combinações...');
      const token = localStorage.getItem('token')
      
      if (!token) {
        console.error('❌ [DEBUG] Token não encontrado');
        toast.error('Token de autenticação não encontrado')
        return
      }

      console.log('🔍 [DEBUG] Fazendo requisição para /admin/institution-modality-combinations');
      const response = await fetch('http://localhost:3333/admin/institution-modality-combinations', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      console.log('🔍 [DEBUG] Response status:', response.status);
      
      if (!response.ok) {
        throw new Error(`Erro ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      console.log('🔍 [DEBUG] Dados recebidos:', data);
      console.log('🔍 [DEBUG] Combinações:', data.combinations);
      
      const combinationsArray = data.combinations || [];
      setCombinations(combinationsArray);
      
      console.log(`✅ [DEBUG] ${combinationsArray.length} combinações carregadas com sucesso`);
      
      if (combinationsArray.length === 0) {
        console.warn('⚠️ [DEBUG] Nenhuma combinação foi retornada pela API');
        toast.error('Nenhuma combinação de instituição-modalidade encontrada. Verifique se existem instituições com modalidades associadas.');
      }
    } catch (error) {
      console.error('❌ [DEBUG] Erro ao carregar combinações:', error)
      toast.error('Erro ao carregar combinações de instituição-modalidade')
    }
  }

  const handleAddRole = () => {
    console.log('🔍 [DEBUG] handleAddRole iniciado');
    console.log('🔍 [DEBUG] newRole:', newRole);
    console.log('🔍 [DEBUG] combinations disponíveis:', combinations);
    
    if (!newRole.institutionId || !newRole.modalityId || !newRole.role) {
      console.log('❌ [DEBUG] Campos obrigatórios não preenchidos');
      toast.error('Preencha todos os campos para adicionar uma função')
      return
    }

    // Verificar se já existe uma função para essa combinação
    const existingRole = roles.find(
      r => r.institutionId === newRole.institutionId && r.modalityId === newRole.modalityId
    )

    if (existingRole) {
      console.log('❌ [DEBUG] Função já existe para esta combinação');
      toast.error('Já existe uma função definida para esta combinação de instituição e modalidade')
      return
    }

    console.log('🔍 [DEBUG] Procurando combinação:', {
      institutionId: newRole.institutionId,
      modalityId: newRole.modalityId,
      institutionIdType: typeof newRole.institutionId,
      modalityIdType: typeof newRole.modalityId
    });
    
    console.log('🔍 [DEBUG] Combinações disponíveis para busca:', combinations.map(c => ({
      institutionId: c.institutionId,
      modalityId: c.modalityId,
      institutionIdType: typeof c.institutionId,
      modalityIdType: typeof c.modalityId,
      institutionName: c.institutionName,
      modalityName: c.modalityName
    })));
    
    const combination = combinations.find(
      c => {
        const instMatch = c.institutionId === newRole.institutionId;
        const modMatch = c.modalityId === newRole.modalityId;
        console.log(`🔍 [DEBUG] Comparando: ${c.institutionName} (${instMatch}) + ${c.modalityName} (${modMatch})`);
        return instMatch && modMatch;
      }
    )
    
    console.log('🔍 [DEBUG] Combinação encontrada:', combination);

    if (!combination) {
      console.error('❌ [DEBUG] Combinação não encontrada!');
      console.error('❌ [DEBUG] Combinações disponíveis:', combinations.map(c => ({
        institutionId: c.institutionId,
        institutionName: c.institutionName,
        modalityId: c.modalityId,
        modalityName: c.modalityName
      })));
      
      // Verificar se as combinações foram carregadas
      if (combinations.length === 0) {
        toast.error('Nenhuma combinação de instituição-modalidade foi carregada. Tente recarregar a página.');
      } else {
        toast.error(`Combinação não encontrada. Verifique se a instituição e modalidade estão associadas. (Buscando: ${newRole.institutionId} + ${newRole.modalityId})`);
      }
      return
    }
    
    console.log('✅ [DEBUG] Combinação válida encontrada, adicionando função...');

    const roleToAdd: ContextualRole = {
      institutionId: newRole.institutionId!,
      modalityId: newRole.modalityId!,
      role: newRole.role!,
      institution: {
        id: combination.institutionId,
        name: combination.institutionName
      },
      modality: {
        id: combination.modalityId,
        name: combination.modalityName
      }
    }

    setRoles(prev => [...prev, roleToAdd])
    setNewRole({})
  }

  const handleRemoveRole = (index: number) => {
    setRoles(prev => prev.filter((_, i) => i !== index))
  }

  const handleSave = async () => {
    if (!user) return

    try {
      setSaving(true)
      const token = localStorage.getItem('token')
      
      if (!token) {
        toast.error('Token de autenticação não encontrado')
        return
      }

      const response = await fetch(`http://localhost:3333/admin/users/${user.id}/contextual-roles`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          roles: roles.map(role => ({
            institutionId: role.institutionId,
            modalityId: role.modalityId,
            role: role.role
          }))
        })
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => null)
        throw new Error(errorData?.message || `Erro ${response.status}: ${response.statusText}`)
      }

      toast.success('Funções contextuais atualizadas com sucesso!')
      onSuccess()
      onClose()
    } catch (error) {
      console.error('Erro ao salvar funções contextuais:', error)
      toast.error(error instanceof Error ? error.message : 'Erro ao salvar funções contextuais')
    } finally {
      setSaving(false)
    }
  }

  const getAvailableCombinations = () => {
    return combinations.filter(combination => 
      !roles.some(role => 
        role.institutionId === combination.institutionId && 
        role.modalityId === combination.modalityId
      )
    )
  }

  const getSelectedCombination = () => {
    if (!newRole.institutionId || !newRole.modalityId) return null
    return combinations.find(
      c => c.institutionId === newRole.institutionId && c.modalityId === newRole.modalityId
    )
  }

  if (!user) return null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Gerenciar Funções Contextuais
          </DialogTitle>
          <DialogDescription>
            Defina as funções do usuário <strong>{user.name}</strong> por modalidade e instituição
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Funções Atuais */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Funções Atuais</h3>
            {loading ? (
              <div className="text-center py-4 text-muted-foreground">
                Carregando funções...
              </div>
            ) : roles.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Shield className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>Nenhuma função contextual definida</p>
                <p className="text-sm">Adicione funções específicas por modalidade e instituição</p>
              </div>
            ) : (
              <div className="grid gap-3">
                {roles.map((role, index) => (
                  <Card key={index}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2">
                            <Building className="h-4 w-4 text-muted-foreground" />
                            <span className="font-medium">{role.institution?.name}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Activity className="h-4 w-4 text-muted-foreground" />
                            <span>{role.modality?.name}</span>
                          </div>
                          <Badge 
                            variant="outline" 
                            className={`bg-${roleColors[role.role]}-100 text-${roleColors[role.role]}-800 border-${roleColors[role.role]}-200`}
                          >
                            <Shield className="h-3 w-3 mr-1" />
                            {roleLabels[role.role]}
                          </Badge>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveRole(index)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Adicionar Nova Função */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Adicionar Nova Função</h3>
            <Card>
              <CardContent className="p-4">
                <div className="grid gap-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Seleção de Combinação Instituição-Modalidade */}
                    <div className="md:col-span-2">
                      <Label htmlFor="combination">Instituição e Modalidade</Label>
                      <Select
                        value={newRole.institutionId && newRole.modalityId ? `${newRole.institutionId}|${newRole.modalityId}` : ''}
                        onValueChange={(value) => {
                          console.log('🔍 [DEBUG] Select onValueChange chamado com valor:', value);
                          if (value) {
                            const [institutionId, modalityId] = value.split('|')
                            console.log('🔍 [DEBUG] IDs extraídos:', { institutionId, modalityId });
                            setNewRole(prev => ({ ...prev, institutionId, modalityId }))
                          } else {
                            setNewRole(prev => ({ ...prev, institutionId: undefined, modalityId: undefined }))
                          }
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione uma combinação" />
                        </SelectTrigger>
                        <SelectContent>
                          {getAvailableCombinations().map((combination) => (
                            <SelectItem 
                              key={`${combination.institutionId}|${combination.modalityId}`}
                              value={`${combination.institutionId}|${combination.modalityId}`}
                            >
                              <div className="flex items-center gap-2">
                                <Building className="h-4 w-4" />
                                <span>{combination.institutionName}</span>
                                <span className="text-muted-foreground">•</span>
                                <Activity className="h-4 w-4" />
                                <span>{combination.modalityName}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Seleção de Função */}
                    <div>
                      <Label htmlFor="role">Função</Label>
                      <Select
                        value={newRole.role || ''}
                        onValueChange={(value) => setNewRole(prev => ({ ...prev, role: value as ContextualRole['role'] }))}
                      >
                        <SelectTrigger>
                                                    <SelectValue placeholder="Selecione uma função" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="OWNER">Proprietário</SelectItem>
                          <SelectItem value="ADMIN">Administrador</SelectItem>
                          <SelectItem value="INSTRUCTOR">Instrutor</SelectItem>
                          <SelectItem value="STUDENT">Aluno</SelectItem>
                          <SelectItem value="FINANCIAL">Financeiro</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <Button
                    onClick={handleAddRole}
                    disabled={!newRole.institutionId || !newRole.modalityId || !newRole.role}
                    className="w-full"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Adicionar Função
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Botões de Ação */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="outline" onClick={onClose} disabled={saving}>
              Cancelar
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? 'Salvando...' : 'Salvar Funções'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default ManageContextualRolesModal