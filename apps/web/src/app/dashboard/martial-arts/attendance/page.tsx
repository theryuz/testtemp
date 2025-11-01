"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Search, Check, X, Clock, Save } from "lucide-react";
import { toast } from "sonner";
import { InstructorRoute } from "@/components/ProtectedRoute";
import { apiService } from "@/lib/api";
import { useMartialArtsContext } from "@/contexts/MartialArtsContext";

interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  className: string;
  date: string;
  status: "PRESENT" | "ABSENT" | "LATE";
  notes?: string;
  present?: boolean;
}

interface Class {
  id: string;
  name: string;
  instructor: {
    id: string;
    name: string | null;
  };
  _count: {
    classStudents: number;
  };
}

interface Student {
  id: string;
  name: string | null;
  email: string;
  avatarUrl: string | null;
}

export default function AttendancePage() {
  const { selectedOrganization, selectedModality } = useMartialArtsContext();
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedClass, setSelectedClass] = useState<string>("all");
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // Carregar turmas
  const loadClasses = async () => {
    if (!selectedOrganization) return;
    
    try {
      const response = await apiService.getClasses(
        selectedOrganization.slug,
        selectedModality?.id
      );
      setClasses(response.classes);
    } catch (error) {
      console.error('Erro ao carregar turmas:', error);
      toast.error('Erro ao carregar turmas');
    }
  };

  // Carregar registros de frequência
  const loadAttendanceRecords = async () => {
    if (!selectedOrganization || selectedClass === "all") {
      setAttendanceRecords([]);
      return;
    }

    try {
      const startDate = new Date(selectedDate);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(selectedDate);
      endDate.setHours(23, 59, 59, 999);

      const response = await apiService.getAttendance(
        selectedOrganization.slug,
        selectedClass,
        {
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString()
        }
      );

      // Converter dados da API para o formato esperado
      const records = response.attendance.map(record => ({
        id: record.id,
        studentId: record.student.id,
        studentName: record.student.name || record.student.email,
        className: classes.find(c => c.id === selectedClass)?.name || '',
        date: selectedDate,
        status: record.present ? "PRESENT" as const : "ABSENT" as const,
        notes: record.notes || undefined,
        present: record.present
      }));

      setAttendanceRecords(records);
    } catch (error) {
      console.error('Erro ao carregar frequência:', error);
      toast.error('Erro ao carregar registros de frequência');
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await loadClasses();
      setLoading(false);
    };
    
    loadData();
  }, [selectedOrganization, selectedModality]);

  useEffect(() => {
    loadAttendanceRecords();
  }, [selectedClass, selectedDate, classes]);

  const filteredRecords = attendanceRecords.filter(record => {
    const matchesSearch = record.studentName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesClass = selectedClass === "all" || record.className === classes.find(c => c.id === selectedClass)?.name;
    return matchesSearch && matchesClass;
  });

  const handleStatusChange = (recordId: string, newStatus: "PRESENT" | "ABSENT" | "LATE") => {
    setAttendanceRecords(prev => 
      prev.map(record => 
        record.id === recordId ? { 
          ...record, 
          status: newStatus,
          present: newStatus === "PRESENT" || newStatus === "LATE"
        } : record
      )
    );
    setHasChanges(true);
    toast.success("Status de presença atualizado (não salvo)");
  };

  const saveAttendance = async () => {
    if (!selectedOrganization || selectedClass === "all" || !hasChanges) {
      return;
    }

    try {
      setSaving(true);
      
      const attendanceData = {
        attendanceRecords: attendanceRecords.map(record => ({
          studentId: record.studentId,
          present: record.status === "PRESENT" || record.status === "LATE",
          notes: record.notes || undefined
        })),
        date: new Date(selectedDate).toISOString()
      };

      await apiService.createAttendance(
        selectedOrganization.slug,
        selectedClass,
        attendanceData
      );

      setHasChanges(false);
      toast.success("Frequência salva com sucesso!");
      
      // Recarregar dados para sincronizar
      await loadAttendanceRecords();
    } catch (error: any) {
      console.error('Erro ao salvar frequência:', error);
      
      if (error.message?.includes('already recorded')) {
        toast.error('Frequência já foi registrada para esta data. Use a função de edição.');
      } else {
        toast.error('Erro ao salvar frequência. Tente novamente.');
      }
    } finally {
      setSaving(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PRESENT":
        return <Badge className="bg-green-100 text-green-800">Presente</Badge>;
      case "LATE":
        return <Badge className="bg-yellow-100 text-yellow-800">Atrasado</Badge>;
      case "ABSENT":
        return <Badge className="bg-red-100 text-red-800">Ausente</Badge>;
      default:
        return <Badge variant="secondary">-</Badge>;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "PRESENT":
        return <Check className="h-4 w-4 text-green-600" />;
      case "LATE":
        return <Clock className="h-4 w-4 text-yellow-600" />;
      case "ABSENT":
        return <X className="h-4 w-4 text-red-600" />;
      default:
        return null;
    }
  };

  const presentCount = filteredRecords.filter(r => r.status === "PRESENT").length;
  const lateCount = filteredRecords.filter(r => r.status === "LATE").length;
  const absentCount = filteredRecords.filter(r => r.status === "ABSENT").length;
  const totalCount = filteredRecords.length;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <InstructorRoute>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Controle de Frequência</h1>
            <p className="text-muted-foreground">
              Gerencie a presença dos alunos nas suas turmas
            </p>
          </div>
          {hasChanges && (
            <Button 
              onClick={saveAttendance} 
              disabled={saving || selectedClass === "all"}
              className="bg-green-600 hover:bg-green-700"
            >
              <Save className="h-4 w-4 mr-2" />
              {saving ? "Salvando..." : "Salvar Frequência"}
            </Button>
          )}
        </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Presentes</CardTitle>
            <Check className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{presentCount}</div>
            <p className="text-xs text-muted-foreground">
              {totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0}% do total
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Atrasados</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{lateCount}</div>
            <p className="text-xs text-muted-foreground">
              {totalCount > 0 ? Math.round((lateCount / totalCount) * 100) : 0}% do total
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ausentes</CardTitle>
            <X className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{absentCount}</div>
            <p className="text-xs text-muted-foreground">
              {totalCount > 0 ? Math.round((absentCount / totalCount) * 100) : 0}% do total
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCount}</div>
            <p className="text-xs text-muted-foreground">alunos registrados</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Registro de Frequência</CardTitle>
          <CardDescription>
            Marque a presença dos alunos para a data selecionada
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 mb-4">
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <Input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-auto"
              />
            </div>
            <Select value={selectedClass} onValueChange={(value) => {
              setSelectedClass(value);
              setHasChanges(false); // Reset changes when changing class
            }}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Selecionar turma" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as turmas</SelectItem>
                {classes.map((cls) => (
                  <SelectItem key={cls.id} value={cls.id}>
                    {cls.name} ({cls._count.classStudents} alunos)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex items-center space-x-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar aluno..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-sm"
              />
            </div>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Aluno</TableHead>
                <TableHead>Turma</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Observações</TableHead>
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRecords.map((record) => (
                <TableRow key={record.id}>
                  <TableCell className="font-medium">
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(record.status)}
                      <span>{record.studentName}</span>
                    </div>
                  </TableCell>
                  <TableCell>{record.className}</TableCell>
                  <TableCell>{getStatusBadge(record.status)}</TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">
                      {record.notes || "-"}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-1">
                      <Button
                        variant={record.status === "PRESENT" ? "default" : "outline"}
                        size="sm"
                        onClick={() => handleStatusChange(record.id, "PRESENT")}
                      >
                        <Check className="h-3 w-3" />
                      </Button>
                      <Button
                        variant={record.status === "LATE" ? "default" : "outline"}
                        size="sm"
                        onClick={() => handleStatusChange(record.id, "LATE")}
                      >
                        <Clock className="h-3 w-3" />
                      </Button>
                      <Button
                        variant={record.status === "ABSENT" ? "destructive" : "outline"}
                        size="sm"
                        onClick={() => handleStatusChange(record.id, "ABSENT")}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {filteredRecords.length === 0 && selectedClass !== "all" && (
            <div className="text-center py-8">
              <p className="text-muted-foreground">
                {loading ? "Carregando registros..." : "Nenhum registro de frequência encontrado para esta data"}
              </p>
              {!loading && selectedClass !== "all" && (
                <p className="text-sm text-muted-foreground mt-2">
                  Selecione uma turma e marque a presença dos alunos para criar registros
                </p>
              )}
            </div>
          )}
          
          {selectedClass === "all" && (
            <div className="text-center py-8">
              <p className="text-muted-foreground">
                Selecione uma turma específica para visualizar e gerenciar a frequência
              </p>
            </div>
          )}
        </CardContent>
      </Card>
      </div>
    </InstructorRoute>
  );
}