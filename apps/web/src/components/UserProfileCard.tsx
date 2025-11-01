"use client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CustomInput } from "@/components/input-style";
import { useState } from "react";

interface UserProfileCardProps {
  name: string;
  email: string;
  city?: string;
  birth?: string;
  avatar?: string;
  onUpdate?: (data: { name?: string; avatarUrl?: string }) => Promise<void>;
}

export function UserProfileCard({
  name,
  email,
  birth,
  avatar,
  onUpdate,
}: UserProfileCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: name || '',
    avatarUrl: avatar || '',
  });

  const toggleEditing = () => {
    setIsEditing((prev) => !prev);
    if (isEditing) {
      // Reset form data when canceling edit
      setFormData({
        name: name || '',
        avatarUrl: avatar || '',
      });
    }
  };

  const handleSave = async () => {
    if (onUpdate) {
      try {
        await onUpdate({
          name: formData.name,
          avatarUrl: formData.avatarUrl.trim() || undefined,
        });
        setIsEditing(false);
      } catch (error) {
        console.error('Erro ao salvar:', error);
      }
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };
  return (
    <Card className="rounded-2xl shadow-md md:w-xl">
      <CardHeader className="justify-center">
        <CardTitle className="text-2xl">Perfil</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-4 justify-center">
          <Avatar>
            <AvatarImage src={avatar} />
            <AvatarFallback>{name.slice(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div>
            <p className="text-lg font-semibold">{name}</p>
            <p className="text-sm text-muted-foreground">{email}</p>
          </div>
        </div>

        <div className="mt-4 space-y-2">
          <form action="">
            <div>
              <label className="font-semibold" htmlFor="nome">
                Nome Completo:
              </label>
              {isEditing ? (
                <>
                  <CustomInput
                    id="nome"
                    name="nome"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    placeholder="Digite seu nome"
                    disabled={!isEditing}
                  />
                </>
              ) : (
                <p className="bg-muted p-2 rounded pt-2">{name}</p>
              )}
            </div>

            <div>
              <label className="font-semibold" htmlFor="email">
                E-mail:
              </label>
              <p className="bg-muted p-2 rounded pt-2">{email}</p>
            </div>

            <div>
              <label className="font-semibold" htmlFor="avatarUrl">
                URL do Avatar:
              </label>
              {isEditing ? (
                <>
                  <CustomInput
                    id="avatarUrl"
                    name="avatarUrl"
                    value={formData.avatarUrl}
                    onChange={(e) => handleInputChange('avatarUrl', e.target.value)}
                    placeholder="URL da imagem do avatar"
                    disabled={!isEditing}
                  />
                </>
              ) : (
                <p className="bg-muted p-2 rounded pt-2">{avatar || 'Não definido'}</p>
              )}
            </div>

            <div>
              <label className="font-semibold" htmlFor="birth">
                Data de Nascimento:
              </label>
              {isEditing ? (
                <>
                  <CustomInput
                    id="birth"
                    type="date"
                    name="birth"
                    label="Data de Nascimento"
                    disabled={!isEditing}
                  />
                </>
              ) : (
                <p className="bg-muted p-2 rounded pt-2">{birth}</p>
              )}
            </div>
          </form>
        </div>

        <div className="mt-4 flex justify-end gap-2">
          {isEditing ? (
            <>
              <Button
                type="button"
                onClick={toggleEditing}
                variant="outline"
              >
                Cancelar
              </Button>
              <Button
                type="button"
                onClick={handleSave}
                className="bg-red-600 hover:bg-red-400 text-white px-4 py-2 rounded-md"
              >
                Salvar
              </Button>
            </>
          ) : (
            <Button
              type="button"
              onClick={toggleEditing}
              className="bg-red-600 hover:bg-red-400 text-white px-4 py-2 rounded-md"
            >
              Editar Perfil
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
