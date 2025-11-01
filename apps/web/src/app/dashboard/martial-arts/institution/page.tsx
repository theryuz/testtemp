"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Building2, Users, GraduationCap, MapPin, Phone, Mail, Globe, Edit2, Save, X } from "lucide-react";
import { toast } from "sonner";

interface Institution {
  id: string;
  name: string;
  description: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  foundedYear: number;
  studentsCount: number;
  instructorsCount: number;
  modalitiesCount: number;
  logo: string;
}

interface InstitutionStats {
  totalStudents: number;
  activeClasses: number;
  totalInstructors: number;
  monthlyRevenue: number;
}

export default function InstitutionPage() {
  const [institution, setInstitution] = useState<Institution | null>(null);
  const [stats, setStats] = useState<InstitutionStats | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedInstitution, setEditedInstitution] = useState<Institution | null>(null);
  const [loading, setLoading] = useState(true);

  const loadInstitution = async () => {
    try {
      setLoading(true);
      
      // Carregar dados da instituição
      const institutionResponse = await fetch('/api/institution');
      if (!institutionResponse.ok) {
        throw new Error('Falha ao carregar dados da instituição');
      }
      const institutionData = await institutionResponse.json();
      
      // Carregar estatísticas
      const statsResponse = await fetch('/api/institution/stats');
      if (!statsResponse.ok) {
        throw new Error('Falha ao carregar estatísticas');
      }
      const statsData = await statsResponse.json();
      
      setInstitution(institutionData.institution);
      setEditedInstitution(institutionData.institution);
      setStats(statsData.stats);
    } catch (error) {
      console.error('Erro ao carregar dados da instituição:', error);
      toast.error('Erro ao carregar dados da instituição');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInstitution();
  }, []);

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleSave = () => {
    if (editedInstitution) {
      setInstitution(editedInstitution);
      setIsEditing(false);
      toast.success("Informações da instituição atualizadas com sucesso!");
    }
  };

  const handleCancel = () => {
    setEditedInstitution(institution);
    setIsEditing(false);
  };

  const handleInputChange = (field: keyof Institution, value: string | number) => {
    if (editedInstitution) {
      setEditedInstitution({ ...editedInstitution, [field]: value });
    }
  };

  if (loading || !institution || !stats) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const displayInstitution = isEditing ? editedInstitution! : institution;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gestão da Instituição</h1>
          <p className="text-muted-foreground">
            Gerencie as informações e configurações da sua instituição
          </p>
        </div>
        {!isEditing ? (
          <Button onClick={handleEdit}>
            <Edit2 className="mr-2 h-4 w-4" />
            Editar Informações
          </Button>
        ) : (
          <div className="flex space-x-2">
            <Button onClick={handleSave}>
              <Save className="mr-2 h-4 w-4" />
              Salvar
            </Button>
            <Button variant="outline" onClick={handleCancel}>
              <X className="mr-2 h-4 w-4" />
              Cancelar
            </Button>
          </div>
        )}
      </div>

      {/* Estatísticas */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Alunos</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalStudents}</div>
            <p className="text-xs text-muted-foreground">
              +12% em relação ao mês anterior
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Turmas Ativas</CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeClasses}</div>
            <p className="text-xs text-muted-foreground">
              em {displayInstitution.modalitiesCount} modalidades
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Instrutores</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalInstructors}</div>
            <p className="text-xs text-muted-foreground">
              equipe qualificada
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Receita Mensal</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              R$ {stats.monthlyRevenue.toLocaleString('pt-BR')}
            </div>
            <p className="text-xs text-muted-foreground">
              +8% em relação ao mês anterior
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Informações Básicas */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Informações da Instituição</CardTitle>
            <CardDescription>
              Dados básicos e informações de contato
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center">
                <Building2 className="h-8 w-8 text-blue-600" />
              </div>
              <div className="flex-1">
                <div className="grid gap-2">
                  <Label htmlFor="name">Nome da Instituição</Label>
                  {isEditing ? (
                    <Input
                      id="name"
                      value={displayInstitution.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                    />
                  ) : (
                    <p className="text-lg font-semibold">{displayInstitution.name}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Descrição</Label>
              {isEditing ? (
                <Textarea
                  id="description"
                  value={displayInstitution.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  rows={3}
                />
              ) : (
                <p className="text-muted-foreground">{displayInstitution.description}</p>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                {isEditing ? (
                  <Input
                    id="email"
                    type="email"
                    value={displayInstitution.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                  />
                ) : (
                  <div className="flex items-center space-x-2">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span>{displayInstitution.email}</span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Telefone</Label>
                {isEditing ? (
                  <Input
                    id="phone"
                    value={displayInstitution.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                  />
                ) : (
                  <div className="flex items-center space-x-2">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span>{displayInstitution.phone}</span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="website">Website</Label>
                {isEditing ? (
                  <Input
                    id="website"
                    value={displayInstitution.website}
                    onChange={(e) => handleInputChange('website', e.target.value)}
                  />
                ) : (
                  <div className="flex items-center space-x-2">
                    <Globe className="h-4 w-4 text-muted-foreground" />
                    <a 
                      href={`https://${displayInstitution.website}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      {displayInstitution.website}
                    </a>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="foundedYear">Ano de Fundação</Label>
                {isEditing ? (
                  <Input
                    id="foundedYear"
                    type="number"
                    value={displayInstitution.foundedYear}
                    onChange={(e) => handleInputChange('foundedYear', parseInt(e.target.value))}
                  />
                ) : (
                  <span>{displayInstitution.foundedYear}</span>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Endereço</Label>
              {isEditing ? (
                <Textarea
                  id="address"
                  value={displayInstitution.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  rows={2}
                />
              ) : (
                <div className="flex items-start space-x-2">
                  <MapPin className="h-4 w-4 text-muted-foreground mt-1" />
                  <span>{displayInstitution.address}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Resumo e Ações Rápidas */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Resumo da Instituição</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Anos de Operação</span>
                <Badge variant="outline">
                  {new Date().getFullYear() - displayInstitution.foundedYear} anos
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Total de Alunos</span>
                <Badge className="bg-blue-100 text-blue-800">
                  {displayInstitution.studentsCount}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Instrutores</span>
                <Badge className="bg-green-100 text-green-800">
                  {displayInstitution.instructorsCount}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Modalidades</span>
                <Badge className="bg-purple-100 text-purple-800">
                  {displayInstitution.modalitiesCount}
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Ações Rápidas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button className="w-full" variant="outline">
                <Users className="mr-2 h-4 w-4" />
                Gerenciar Alunos
              </Button>
              <Button className="w-full" variant="outline">
                <GraduationCap className="mr-2 h-4 w-4" />
                Gerenciar Turmas
              </Button>
              <Button className="w-full" variant="outline">
                <Building2 className="mr-2 h-4 w-4" />
                Relatórios
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}