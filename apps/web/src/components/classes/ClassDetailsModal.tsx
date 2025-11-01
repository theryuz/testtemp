"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Users, Calendar, Clock, UserMinus, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { apiService } from "@/lib/api";
import { useMartialArts } from "@/contexts/MartialArtsContext";

interface ClassDetailsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  classId: string | null;
}

interface ClassDetails {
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
  students: Array<{
    id: string;
    name: string | null;
    email: string;
    avatarUrl: string | null;
    joinedAt: string;
  }>;
}

export function ClassDetailsModal({
  open,
  onOpenChange,
  classId,
}: ClassDetailsModalProps) {
  const { selectedInstitution } = useMartialArts();
  const [loading, setLoading] = useState(false);
  const [classDetails, setClassDetails] = useState<ClassDetails | null>(null);

  useEffect(() => {
    if (open && classId && selectedInstitution) {
      loadClassDetails();
    }
  }, [open, classId, selectedInstitution]);

  const loadClassDetails = async () => {
    if (!classId || !selectedInstitution) return;

    setLoading(true);
    try {
      const response = await apiService.getClass(
        selectedInstitution.slug,
        classId
      );
      setClassDetails(response.class);
    } catch (error) {
      console.error("Erro ao carregar detalhes da turma:", error);
      toast.error("Erro ao carregar detalhes da turma");
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveStudent = async (studentId: string) => {
    if (!classId || !selectedInstitution) return;

    try {
      await apiService.removeStudentFromClass(
        selectedInstitution.slug,
        classId,
        studentId
      );
      toast.success("Aluno removido da turma");
      loadClassDetails(); // Recarregar dados
    } catch (error) {
      console.error("Erro ao remover aluno:", error);
      toast.error("Erro ao remover aluno da turma");
    }
  };

  const getInitials = (name: string | null, email: string) => {
    if (name) {
      return name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
    }
    return email.slice(0, 2).toUpperCase();
  };

  if (loading) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[800px]">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (!classDetails) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[800px]">
          <div className="text-center py-8">
            <p className="text-muted-foreground">Turma não encontrada</p>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[900px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {classDetails.name}
            <Badge variant={classDetails.isActive ? "default" : "secondary"}>
              {classDetails.isActive ? "Ativa" : "Inativa"}
            </Badge>
          </DialogTitle>
          <DialogDescription>
            {classDetails.description || "Detalhes da turma"}
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Visão Geral</TabsTrigger>
            <TabsTrigger value="students">
              Alunos ({classDetails.students.length})
            </TabsTrigger>
            <TabsTrigger value="schedule">Cronograma</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Total de Alunos
                  </CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {classDetails.students.length}
                    {classDetails.maxStudents && (
                      <span className="text-sm font-normal text-muted-foreground">
                        /{classDetails.maxStudents}
                      </span>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Taxa de Ocupação
                  </CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {classDetails.maxStudents
                      ? Math.round(
                          (classDetails.students.length /
                            classDetails.maxStudents) *
                            100
                        )
                      : 100}
                    %
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Data de Criação
                  </CardTitle>
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-sm">
                    {new Date(classDetails.createdAt).toLocaleDateString(
                      "pt-BR"
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Instrutor</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center space-x-3">
                    <Avatar>
                      <AvatarImage
                        src={classDetails.instructor.avatarUrl || undefined}
                      />
                      <AvatarFallback>
                        {getInitials(
                          classDetails.instructor.name,
                          classDetails.instructor.email
                        )}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">
                        {classDetails.instructor.name || "Nome não informado"}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {classDetails.instructor.email}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Informações</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">
                      {classDetails.schedule || "Horário não definido"}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline">
                      {classDetails.modality.name}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="students" className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium">Alunos da Turma</h3>
              <Button size="sm">
                <UserPlus className="h-4 w-4 mr-2" />
                Adicionar Aluno
              </Button>
            </div>

            {classDetails.students.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Aluno</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Data de Ingresso</TableHead>
                    <TableHead>Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {classDetails.students.map((student) => (
                    <TableRow key={student.id}>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={student.avatarUrl || undefined} />
                            <AvatarFallback className="text-xs">
                              {getInitials(student.name, student.email)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-medium">
                            {student.name || "Nome não informado"}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>{student.email}</TableCell>
                      <TableCell>
                        {new Date(student.joinedAt).toLocaleDateString("pt-BR")}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveStudent(student.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <UserMinus className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="text-center py-8">
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  Nenhum aluno matriculado nesta turma
                </p>
                <Button className="mt-4" size="sm">
                  <UserPlus className="h-4 w-4 mr-2" />
                  Adicionar Primeiro Aluno
                </Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="schedule" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Cronograma da Turma</CardTitle>
                <CardDescription>
                  Horários e atividades programadas
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    Funcionalidade em desenvolvimento
                  </p>
                  <p className="text-sm text-muted-foreground mt-2">
                    Em breve você poderá visualizar e gerenciar o cronograma
                    completo da turma
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
