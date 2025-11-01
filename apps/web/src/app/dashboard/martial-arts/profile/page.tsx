"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { User, Mail, Phone, MapPin, Calendar, Award, Edit2, Save, X } from "lucide-react";
import { toast } from "sonner";
import { apiService } from "@/lib/api";
import { useMartialArtsContext } from "@/contexts/MartialArtsContext";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
  age?: number;
  profilePublic: boolean;
  createdAt: string;
  graduations: Array<{
    id: string;
    beltColor: string;
    graduatedAt: string;
    modality: {
      name: string;
    };
  }>;
  institutions: Array<{
    id: string;
    name: string;
    role: string;
  }>;
  badges: Array<{
    id: string;
    name: string;
    description: string;
    category: string;
    color: string;
  }>;
}

export default function ProfilePage() {
  const { selectedInstitution } = useMartialArtsContext();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedProfile, setEditedProfile] = useState<Partial<UserProfile>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiService.getProfile();
      setProfile(response.user);
      setEditedProfile({
        name: response.user.name,
        phone: response.user.phone || '',
        age: response.user.age,
        profilePublic: response.user.profilePublic
      });
    } catch (err) {
      console.error('Erro ao carregar perfil:', err);
      setError('Erro ao carregar perfil do usuário');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleSave = async () => {
    try {
      const updateData: any = {};
      
      if (editedProfile.name !== profile?.name) {
        updateData.name = editedProfile.name;
      }
      if (editedProfile.phone !== profile?.phone) {
        updateData.phone = editedProfile.phone;
      }
      if (editedProfile.age !== profile?.age) {
        updateData.age = editedProfile.age;
      }
      if (editedProfile.profilePublic !== profile?.profilePublic) {
        updateData.profilePublic = editedProfile.profilePublic;
      }

      if (Object.keys(updateData).length > 0) {
        await apiService.updateProfile(updateData);
        await loadProfile(); // Recarregar perfil atualizado
        toast.success("Perfil atualizado com sucesso!");
      }
      
      setIsEditing(false);
    } catch (error) {
      console.error('Erro ao atualizar perfil:', error);
      toast.error('Erro ao atualizar perfil');
    }
  };

  const handleCancel = () => {
    if (profile) {
      setEditedProfile({
        name: profile.name,
        phone: profile.phone || '',
        age: profile.age,
        profilePublic: profile.profilePublic
      });
    }
    setIsEditing(false);
  };

  const handleInputChange = (field: string, value: string | number | boolean) => {
    setEditedProfile(prev => ({ ...prev, [field]: value }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <p className="text-red-500">{error || 'Erro ao carregar perfil'}</p>
        <Button onClick={loadProfile}>Tentar novamente</Button>
      </div>
    );
  }

  const displayProfile = {
    ...profile,
    ...editedProfile
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Meu Perfil</h1>
          <p className="text-muted-foreground">
            Gerencie suas informações pessoais e conquistas
          </p>
        </div>
        {!isEditing ? (
          <Button onClick={handleEdit}>
            <Edit2 className="mr-2 h-4 w-4" />
            Editar Perfil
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

      <div className="grid gap-6 md:grid-cols-3">
        {/* Informações Básicas */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Informações Pessoais</CardTitle>
            <CardDescription>
              Suas informações básicas e de contato
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-4">
              <Avatar className="h-20 w-20">
                <AvatarImage src={displayProfile.avatarUrl} alt={displayProfile.name} />
                <AvatarFallback>
                  {displayProfile.name.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="grid gap-2">
                  <Label htmlFor="name">Nome Completo</Label>
                  {isEditing ? (
                    <Input
                      id="name"
                      value={displayProfile.name || ''}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                    />
                  ) : (
                    <p className="text-lg font-semibold">{displayProfile.name}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                {isEditing ? (
                  <Input
                    id="email"
                    type="email"
                    value={displayProfile.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                  />
                ) : (
                  <div className="flex items-center space-x-2">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span>{displayProfile.email}</span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Telefone</Label>
                {isEditing ? (
                  <Input
                    id="phone"
                    value={displayProfile.phone || ''}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    placeholder="(11) 99999-9999"
                  />
                ) : (
                  <div className="flex items-center space-x-2">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span>{displayProfile.phone || 'Não informado'}</span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="age">Idade</Label>
                {isEditing ? (
                  <Input
                    id="age"
                    type="number"
                    value={displayProfile.age || ''}
                    onChange={(e) => handleInputChange('age', parseInt(e.target.value) || undefined)}
                    placeholder="25"
                  />
                ) : (
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span>{displayProfile.age ? `${displayProfile.age} anos` : 'Não informado'}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="profilePublic">Perfil Público</Label>
              <div className="flex items-center space-x-2">
                {isEditing ? (
                  <input
                    id="profilePublic"
                    type="checkbox"
                    checked={displayProfile.profilePublic}
                    onChange={(e) => handleInputChange('profilePublic', e.target.checked)}
                    className="rounded border-gray-300"
                  />
                ) : (
                  <span className={`px-2 py-1 rounded text-xs ${
                    displayProfile.profilePublic 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {displayProfile.profilePublic ? 'Público' : 'Privado'}
                  </span>
                )}
                <span className="text-sm text-muted-foreground">
                  {displayProfile.profilePublic 
                    ? 'Seu perfil é visível para outros usuários' 
                    : 'Seu perfil é privado'}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Informações de Arte Marcial */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Graduações</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {displayProfile.graduations.length > 0 ? (
                displayProfile.graduations.map((graduation) => (
                  <div key={graduation.id} className="flex items-center justify-between">
                    <div>
                      <span className="text-sm font-medium">{graduation.modality.name}</span>
                      <p className="text-xs text-muted-foreground">
                        {new Date(graduation.graduatedAt).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                    <Badge className="bg-blue-100 text-blue-800">
                      {graduation.beltColor}
                    </Badge>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">Nenhuma graduação registrada</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Instituições</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {displayProfile.institutions.length > 0 ? (
                displayProfile.institutions.map((institution) => (
                  <div key={institution.id} className="flex items-center justify-between">
                    <span className="text-sm font-medium">{institution.name}</span>
                    <Badge variant="outline">{institution.role}</Badge>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">Nenhuma instituição vinculada</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Badges</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {displayProfile.badges.length > 0 ? (
                  displayProfile.badges.map((badge) => (
                    <div key={badge.id} className="flex items-center space-x-2">
                      <div 
                        className="w-4 h-4 rounded-full" 
                        style={{ backgroundColor: badge.color }}
                      />
                      <div className="flex-1">
                        <span className="text-sm font-medium">{badge.name}</span>
                        <p className="text-xs text-muted-foreground">{badge.description}</p>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {badge.category}
                      </Badge>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">Nenhuma badge conquistada</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Informações da Conta</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Membro desde</span>
                <span className="text-sm text-muted-foreground">
                  {new Date(displayProfile.createdAt).toLocaleDateString('pt-BR')}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Tempo na plataforma</span>
                <span className="text-sm text-muted-foreground">
                  {Math.floor((new Date().getTime() - new Date(displayProfile.createdAt).getTime()) / (1000 * 60 * 60 * 24))} dias
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}