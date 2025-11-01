"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { apiService } from "@/lib/api";
import { useMartialArts } from "@/contexts/MartialArtsContext";

interface ClassModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  classData?: {
    id: string;
    name: string;
    description: string | null;
    schedule: string | null;
    maxStudents: number | null;
    isActive: boolean;
    instructor: {
      id: string;
      name: string | null;
    };
  } | null;
  onSuccess: () => void;
}

interface Instructor {
  id: string;
  name: string | null;
  email: string;
}

export function ClassModal({
  open,
  onOpenChange,
  classData,
  onSuccess,
}: ClassModalProps) {
  const { selectedInstitution, selectedModality } = useMartialArts();
  const [loading, setLoading] = useState(false);
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    schedule: "",
    maxStudents: "",
    instructorId: "",
    isActive: true,
  });

  const isEditing = !!classData;

  useEffect(() => {
    if (classData) {
      setFormData({
        name: classData.name,
        description: classData.description || "",
        schedule: classData.schedule || "",
        maxStudents: classData.maxStudents?.toString() || "",
        instructorId: classData.instructor.id,
        isActive: classData.isActive,
      });
    } else {
      setFormData({
        name: "",
        description: "",
        schedule: "",
        maxStudents: "",
        instructorId: "",
        isActive: true,
      });
    }
  }, [classData]);

  useEffect(() => {
    if (open && selectedInstitution) {
      loadInstructors();
    }
  }, [open, selectedInstitution]);

  const loadInstructors = async () => {
    if (!selectedInstitution) return;

    try {
      const response = await apiService.get(`/organizations/${selectedInstitution}/instructors`);
      if (response.success && response.data) {
        setInstructors(response.data.instructors || []);
      } else {
        console.error("Erro ao carregar instrutores:", response.error);
        toast.error("Erro ao carregar instrutores");
      }
    } catch (error) {
      console.error("Erro ao carregar instrutores:", error);
      toast.error("Erro ao carregar instrutores");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedInstitution || !selectedModality) {
      toast.error("Selecione uma instituição e modalidade");
      return;
    }

    if (!formData.name.trim()) {
      toast.error("Nome da turma é obrigatório");
      return;
    }

    setLoading(true);

    try {
      const data = {
        name: formData.name.trim(),
        description: formData.description.trim() || undefined,
        schedule: formData.schedule.trim() || undefined,
        maxStudents: formData.maxStudents
          ? parseInt(formData.maxStudents)
          : undefined,
        modalityId: selectedModality.id,
        instructorId: formData.instructorId || undefined,
        ...(isEditing && { isActive: formData.isActive }),
      };

      if (isEditing && classData) {
        await apiService.updateClass(
          selectedInstitution.slug,
          classData.id,
          data
        );
        toast.success("Turma atualizada com sucesso!");
      } else {
        await apiService.createClass(selectedInstitution.slug, data);
        toast.success("Turma criada com sucesso!");
      }

      onSuccess();
      onOpenChange(false);
    } catch (error) {
      console.error("Erro ao salvar turma:", error);
      toast.error(
        isEditing ? "Erro ao atualizar turma" : "Erro ao criar turma"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Editar Turma" : "Nova Turma"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Atualize as informações da turma"
              : "Preencha os dados para criar uma nova turma"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nome da Turma *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, name: e.target.value }))
              }
              placeholder="Ex: Turma Iniciante A"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrição</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              placeholder="Descrição da turma (opcional)"
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="schedule">Horário</Label>
            <Input
              id="schedule"
              value={formData.schedule}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, schedule: e.target.value }))
              }
              placeholder="Ex: Segunda e Quarta - 19:00"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="maxStudents">Máximo de Alunos</Label>
            <Input
              id="maxStudents"
              type="number"
              min="1"
              max="100"
              value={formData.maxStudents}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  maxStudents: e.target.value,
                }))
              }
              placeholder="Ex: 20"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="instructor">Instrutor</Label>
            <Select
              value={formData.instructorId}
              onValueChange={(value) =>
                setFormData((prev) => ({ ...prev, instructorId: value }))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione um instrutor" />
              </SelectTrigger>
              <SelectContent>
                {instructors.map((instructor) => (
                  <SelectItem key={instructor.id} value={instructor.id}>
                    {instructor.name || instructor.email}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {isEditing && (
            <div className="flex items-center space-x-2">
              <Switch
                id="isActive"
                checked={formData.isActive}
                onCheckedChange={(checked) =>
                  setFormData((prev) => ({ ...prev, isActive: checked }))
                }
              />
              <Label htmlFor="isActive">Turma ativa</Label>
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Salvando..." : isEditing ? "Atualizar" : "Criar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
