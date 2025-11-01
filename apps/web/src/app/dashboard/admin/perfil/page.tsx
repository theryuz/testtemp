"use client";
import { UserProfileCard } from "@/components/UserProfileCard";
import { useEffect, useState } from "react";
import { apiService } from "@/lib/api";
import { toast } from "sonner";

interface User {
  id: string;
  name: string | null;
  email: string;
  avatarUrl: string | null;
}

export default function PerfilAdminUser() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await apiService.getProfile();
        setUser(response.user);
      } catch (error) {
        console.error('Erro ao carregar perfil:', error);
        toast.error('Erro ao carregar dados do perfil');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleUpdateProfile = async (data: { name?: string; avatarUrl?: string }) => {
    try {
      await apiService.updateProfile(data);
      setUser(prev => prev ? { ...prev, ...data } : null);
      toast.success('Perfil atualizado com sucesso!');
    } catch (error) {
      console.error('Erro ao atualizar perfil:', error);
      toast.error('Erro ao atualizar perfil');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Carregando perfil...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-red-500">Erro ao carregar perfil</div>
      </div>
    );
  }

  return (
    <div>
      <div className="block md:flex items-center justify-center">
        <UserProfileCard
          name={user.name || 'Usuário'}
          email={user.email}
          avatar={user.avatarUrl || undefined}
          onUpdate={handleUpdateProfile}
        />
      </div>
    </div>
  );
}
