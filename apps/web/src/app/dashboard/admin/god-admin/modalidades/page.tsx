"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Search,
  Plus,
  Edit,
  Eye,
  MoreHorizontal,
  Trash2,
  Palette,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { MartialArtsLayout } from "@/components/layouts/MartialArtsLayout";

interface Modality {
  id: string;
  name: string;
  description: string | null;
  color: string;
  createdAt: string;
  updatedAt: string;
  _count?: {
    userGraduations: number;
    classes: number;
  };
}

const colorOptions = [
  { name: "Azul", value: "#3B82F6" },
  { name: "Verde", value: "#10B981" },
  { name: "Vermelho", value: "#EF4444" },
  { name: "Amarelo", value: "#F59E0B" },
  { name: "Roxo", value: "#8B5CF6" },
  { name: "Rosa", value: "#EC4899" },
  { name: "Laranja", value: "#F97316" },
  { name: "Cinza", value: "#6B7280" },
];

export default function ModalidadesPage() {
  const [modalities, setModalities] = useState<Modality[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [newModality, setNewModality] = useState({
    name: "",
    description: "",
    color: "#3B82F6",
  });

  useEffect(() => {
    loadModalities();
  }, []);

  const loadModalities = async () => {
    try {
      setLoading(true);
      const response = await fetch("http://localhost:3333/modalities", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      if (!response.ok) {
        throw new Error("Falha ao carregar modalidades");
      }

      const data = await response.json();
      setModalities(data.modalities || []);
    } catch (err) {
      console.error("Erro ao carregar modalidades:", err);
      setError("Erro ao carregar modalidades");
      toast.error("Erro ao carregar modalidades");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateModality = async () => {
    if (!newModality.name) {
      toast.error("Nome é obrigatório");
      return;
    }

    try {
      setIsCreating(true);
      const response = await fetch("http://localhost:3333/modalities", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newModality),
      });

      if (!response.ok) {
        throw new Error("Falha ao criar modalidade");
      }

      toast.success("Modalidade criada com sucesso!");
      setIsCreateModalOpen(false);
      setNewModality({ name: "", description: "", color: "#3B82F6" });
      loadModalities();
    } catch (err) {
      console.error("Erro ao criar modalidade:", err);
      toast.error("Erro ao criar modalidade");
    } finally {
      setIsCreating(false);
    }
  };

  const filteredModalities = modalities.filter(
    (modality) =>
      modality.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (modality.description &&
        modality.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">
            Carregando modalidades...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-red-500 mb-4">{error}</p>
          <Button onClick={loadModalities}>Tentar Novamente</Button>
        </div>
      </div>
    );
  }

  return (
    <MartialArtsLayout>
      <div className="container mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-2 mb-6">
          <Palette className="h-8 w-8 text-blue-500" />
          <div>
            <h1 className="text-3xl font-bold">Gestão de Modalidades</h1>
            <p className="text-muted-foreground">
              Gerencie as modalidades de artes marciais do sistema
            </p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total de Modalidades
              </CardTitle>
              <Palette className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{modalities.length || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Modalidades Ativas
              </CardTitle>
              <Badge className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{modalities.length || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total de Graduações
              </CardTitle>
              <Badge className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {modalities.reduce(
                  (sum, mod) => sum + (mod._count?.userGraduations || 0),
                  0
                ) || 0}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Modalidades Table */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Modalidades</CardTitle>
                <CardDescription>
                  Lista de todas as modalidades cadastradas
                </CardDescription>
              </div>
              <Dialog
                open={isCreateModalOpen}
                onOpenChange={setIsCreateModalOpen}
              >
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Criar Nova Modalidade
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle>Criar Nova Modalidade</DialogTitle>
                    <DialogDescription>
                      Preencha os dados para criar uma nova modalidade de arte
                      marcial.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="name" className="text-right">
                        Nome
                      </Label>
                      <Input
                        id="name"
                        value={newModality.name}
                        onChange={(e) =>
                          setNewModality((prev) => ({
                            ...prev,
                            name: e.target.value,
                          }))
                        }
                        className="col-span-3"
                        placeholder="Ex: Karatê, Jiu-Jitsu, Taekwondo"
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="description" className="text-right">
                        Descrição
                      </Label>
                      <Textarea
                        id="description"
                        value={newModality.description}
                        onChange={(e) =>
                          setNewModality((prev) => ({
                            ...prev,
                            description: e.target.value,
                          }))
                        }
                        className="col-span-3"
                        placeholder="Descrição da modalidade (opcional)"
                        rows={3}
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="color" className="text-right">
                        Cor
                      </Label>
                      <div className="col-span-3 flex flex-wrap gap-2">
                        {colorOptions.map((color) => (
                          <button
                            key={color.value}
                            type="button"
                            className={`w-8 h-8 rounded-full border-2 ${
                              newModality.color === color.value
                                ? "border-gray-800"
                                : "border-gray-300"
                            }`}
                            style={{ backgroundColor: color.value }}
                            onClick={() =>
                              setNewModality((prev) => ({
                                ...prev,
                                color: color.value,
                              }))
                            }
                            title={color.name}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsCreateModalOpen(false)}
                    >
                      Cancelar
                    </Button>
                    <Button
                      type="button"
                      onClick={handleCreateModality}
                      disabled={isCreating}
                    >
                      {isCreating ? "Criando..." : "Criar Modalidade"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-2 mb-4">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nome ou descrição..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1"
              />
            </div>

            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Cor</TableHead>
                    <TableHead>Nome</TableHead>
                    <TableHead>Descrição</TableHead>
                    <TableHead>Graduações</TableHead>
                    <TableHead>Aulas</TableHead>
                    <TableHead>Criado em</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredModalities.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        {searchTerm
                          ? "Nenhuma modalidade encontrada"
                          : "Nenhuma modalidade cadastrada"}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredModalities.map((modality) => (
                      <TableRow key={modality.id}>
                        <TableCell>
                          <div
                            className="w-6 h-6 rounded-full border"
                            style={{ backgroundColor: modality.color }}
                            title={modality.color}
                          />
                        </TableCell>
                        <TableCell className="font-medium">
                          {modality.name}
                        </TableCell>
                        <TableCell>
                          {modality.description ? (
                            <span className="text-sm text-muted-foreground">
                              {modality.description.length > 50
                                ? `${modality.description.substring(0, 50)}...`
                                : modality.description}
                            </span>
                          ) : (
                            <span className="text-muted-foreground">
                              Sem descrição
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {modality._count?.userGraduations || 0}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {modality._count?.classes || 0}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {new Date(modality.createdAt).toLocaleDateString(
                            "pt-BR"
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Abrir menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>
                                <Eye className="mr-2 h-4 w-4" />
                                Visualizar
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <Edit className="mr-2 h-4 w-4" />
                                Editar
                              </DropdownMenuItem>
                              <DropdownMenuItem className="text-red-600">
                                <Trash2 className="mr-2 h-4 w-4" />
                                Excluir
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </MartialArtsLayout>
  );
}
