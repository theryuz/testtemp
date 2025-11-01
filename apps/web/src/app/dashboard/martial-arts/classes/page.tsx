"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Search, Plus, Eye, Edit, Users, Calendar, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { apiService } from "@/lib/api";
import { useMartialArts } from "@/contexts/MartialArtsContext";
import { ClassModal } from "@/components/classes/ClassModal";
import { ClassDetailsModal } from "@/components/classes/ClassDetailsModal";

interface Class {
  id: string;
  name: string;
  description: string | null;
  schedule: string | null;
  maxStudents: number | null;
  isActive: boolean;
  createdAt: string;
  instructor: {
    id: string;
    name: string | null;
    email: string;
    avatarUrl: string | null;
  };
  modality: {
    id: string;
    name: string;
    description: string | null;
  };
  _count: {
    classStudents: number;
  };
}

export default function ClassesPage() {
  const { selectedInstitution, selectedModality } = useMartialArts();
  const [classes, setClasses] = useState<Class[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [classModalOpen, setClassModalOpen] = useState(false);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [selectedClass, setSelectedClass] = useState<Class | null>(null);
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);

  useEffect(() => {
    if (selectedInstitution) {
      loadClasses();
    }
  }, [selectedInstitution, selectedModality]);

  const loadClasses = async () => {
    if (!selectedInstitution) return;

    setLoading(true);
    try {
      const response = await apiService.getClasses(
        selectedInstitution.slug,
        selectedModality?.id
      );
      setClasses(response.classes);
    } catch (error) {
      console.error('Erro ao carregar turmas:', error);
      toast.error('Erro ao carregar turmas');
    } finally {
      setLoading(false);
    }
  };

  const filteredClasses = classes.filter(cls =>
    cls.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cls.modality.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddClass = () => {
    setSelectedClass(null);
    setClassModalOpen(true);
  };

  const handleViewClass = (cls: Class) => {
    setSelectedClassId(cls.id);
    setDetailsModalOpen(true);
  };

  const handleEditClass = (cls: Class) => {
    setSelectedClass(cls);
    setClassModalOpen(true);
  };

  const handleDeleteClass = async (cls: Class) => {
    if (!selectedInstitution) return;

    try {
      await apiService.deleteClass(selectedInstitution.slug, cls.id);
      toast.success('Turma excluída com sucesso!');
      loadClasses();
    } catch (error) {
      console.error('Erro ao excluir turma:', error);
      toast.error('Erro ao excluir turma');
    }
  };

  const handleModalSuccess = () => {
    loadClasses();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gestão de Turmas</h1>
          <p className="text-muted-foreground">
            Gerencie as turmas da sua modalidade
          </p>
        </div>
        <Button onClick={handleAddClass}>
          <Plus className="mr-2 h-4 w-4" />
          Nova Turma
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Turmas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{classes.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Turmas Ativas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {classes.filter(c => c.isActive).length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Alunos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {classes.reduce((sum, c) => sum + c._count.classStudents, 0)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Taxa de Ocupação</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {classes.length > 0 && classes.some(c => c.maxStudents)
                ? Math.round(
                    (classes.reduce((sum, c) => sum + c._count.classStudents, 0) /
                    classes.reduce((sum, c) => sum + (c.maxStudents || 0), 0)) * 100
                  )
                : 0
              }%
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Turmas</CardTitle>
          <CardDescription>
            Gerencie suas turmas e acompanhe o progresso
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-2 mb-4">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar turmas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome da Turma</TableHead>
                <TableHead>Instrutor</TableHead>
                <TableHead>Horário</TableHead>
                <TableHead>Modalidade</TableHead>
                <TableHead>Alunos</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Data de Criação</TableHead>
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredClasses.map((cls) => (
                <TableRow key={cls.id}>
                  <TableCell className="font-medium">{cls.name}</TableCell>
                  <TableCell>
                    {cls.instructor.name || cls.instructor.email}
                  </TableCell>
                  <TableCell>
                    {cls.schedule || 'Não definido'}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{cls.modality.name}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <span>
                        {cls._count.classStudents}
                        {cls.maxStudents && `/${cls.maxStudents}`}
                      </span>
                      {cls.maxStudents && (
                        <div className="w-16 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full" 
                            style={{ width: `${(cls._count.classStudents / cls.maxStudents) * 100}%` }}
                          ></div>
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge 
                      variant={cls.isActive ? "default" : "secondary"}
                    >
                      {cls.isActive ? "Ativa" : "Inativa"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {new Date(cls.createdAt).toLocaleDateString('pt-BR')}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleViewClass(cls)}
                        title="Visualizar detalhes"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditClass(cls)}
                        title="Editar turma"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            title="Excluir turma"
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Excluir Turma</AlertDialogTitle>
                            <AlertDialogDescription>
                              Tem certeza que deseja excluir a turma "{cls.name}"? 
                              Esta ação não pode ser desfeita e todos os dados relacionados serão perdidos.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDeleteClass(cls)}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              Excluir
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {filteredClasses.length === 0 && (
            <div className="text-center py-8">
              <p className="text-muted-foreground">
                {searchTerm ? 'Nenhuma turma encontrada' : 'Nenhuma turma cadastrada'}
              </p>
              {!searchTerm && (
                <Button className="mt-4" onClick={handleAddClass}>
                  <Plus className="mr-2 h-4 w-4" />
                  Criar Primeira Turma
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modals */}
      <ClassModal
        open={classModalOpen}
        onOpenChange={setClassModalOpen}
        classData={selectedClass}
        onSuccess={handleModalSuccess}
      />

      <ClassDetailsModal
        open={detailsModalOpen}
        onOpenChange={setDetailsModalOpen}
        classId={selectedClassId}
      />
    </div>
  );
}