"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart3, TrendingUp, Users, GraduationCap, DollarSign, Calendar, Download, Filter } from "lucide-react";
import { toast } from "sonner";

interface AttendanceReport {
  month: string;
  totalClasses: number;
  averageAttendance: number;
  attendanceRate: number;
}

interface StudentReport {
  id: string;
  name: string;
  class: string;
  attendanceRate: number;
  lastAttendance: string;
  status: "ACTIVE" | "INACTIVE";
}

interface FinancialReport {
  month: string;
  revenue: number;
  expenses: number;
  profit: number;
  studentsCount: number;
}

interface PerformanceMetrics {
  totalStudents: number;
  activeClasses: number;
  averageAttendance: number;
  monthlyRevenue: number;
  growthRate: number;
}

export default function ReportsPage() {
  const [attendanceData, setAttendanceData] = useState<AttendanceReport[]>([]);
  const [studentData, setStudentData] = useState<StudentReport[]>([]);
  const [financialData, setFinancialData] = useState<FinancialReport[]>([]);
  const [metrics, setMetrics] = useState<PerformanceMetrics | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState("last6months");
  const [selectedClass, setSelectedClass] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simular carregamento de dados
    setTimeout(() => {
      setMetrics({
        totalStudents: 150,
        activeClasses: 12,
        averageAttendance: 85,
        monthlyRevenue: 25000,
        growthRate: 12
      });

      setAttendanceData([
        { month: "Jan 2024", totalClasses: 48, averageAttendance: 28, attendanceRate: 87 },
        { month: "Fev 2024", totalClasses: 44, averageAttendance: 26, attendanceRate: 82 },
        { month: "Mar 2024", totalClasses: 52, averageAttendance: 31, attendanceRate: 89 },
        { month: "Abr 2024", totalClasses: 48, averageAttendance: 29, attendanceRate: 85 },
        { month: "Mai 2024", totalClasses: 50, averageAttendance: 32, attendanceRate: 91 },
        { month: "Jun 2024", totalClasses: 46, averageAttendance: 28, attendanceRate: 83 }
      ]);

      setStudentData([
        {
          id: "1",
          name: "João Silva",
          class: "Turma Iniciante A",
          attendanceRate: 95,
          lastAttendance: "2024-01-15",
          status: "ACTIVE"
        },
        {
          id: "2",
          name: "Maria Santos",
          class: "Turma Avançada B",
          attendanceRate: 88,
          lastAttendance: "2024-01-14",
          status: "ACTIVE"
        },
        {
          id: "3",
          name: "Pedro Costa",
          class: "Turma Kids",
          attendanceRate: 72,
          lastAttendance: "2024-01-10",
          status: "ACTIVE"
        },
        {
          id: "4",
          name: "Ana Oliveira",
          class: "Turma Iniciante A",
          attendanceRate: 45,
          lastAttendance: "2024-01-05",
          status: "INACTIVE"
        }
      ]);

      setFinancialData([
        { month: "Jan 2024", revenue: 24000, expenses: 18000, profit: 6000, studentsCount: 145 },
        { month: "Fev 2024", revenue: 23500, expenses: 17500, profit: 6000, studentsCount: 142 },
        { month: "Mar 2024", revenue: 25500, expenses: 18500, profit: 7000, studentsCount: 148 },
        { month: "Abr 2024", revenue: 24800, expenses: 18200, profit: 6600, studentsCount: 147 },
        { month: "Mai 2024", revenue: 26200, expenses: 19000, profit: 7200, studentsCount: 152 },
        { month: "Jun 2024", revenue: 25000, expenses: 18800, profit: 6200, studentsCount: 150 }
      ]);

      setLoading(false);
    }, 1000);
  }, [selectedPeriod, selectedClass]);

  const handleExportReport = (reportType: string) => {
    toast.success(`Exportando relatório de ${reportType}...`);
  };

  const getAttendanceColor = (rate: number) => {
    if (rate >= 80) return "bg-green-100 text-green-800";
    if (rate >= 60) return "bg-yellow-100 text-yellow-800";
    return "bg-red-100 text-red-800";
  };

  const getStatusBadge = (status: string) => {
    return status === "ACTIVE" 
      ? <Badge className="bg-green-100 text-green-800">Ativo</Badge>
      : <Badge className="bg-red-100 text-red-800">Inativo</Badge>;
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
          <h1 className="text-3xl font-bold tracking-tight">Relatórios</h1>
          <p className="text-muted-foreground">
            Acompanhe o desempenho e métricas da sua instituição
          </p>
        </div>
        <div className="flex space-x-2">
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Período" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="last30days">Últimos 30 dias</SelectItem>
              <SelectItem value="last3months">Últimos 3 meses</SelectItem>
              <SelectItem value="last6months">Últimos 6 meses</SelectItem>
              <SelectItem value="lastyear">Último ano</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline">
            <Filter className="mr-2 h-4 w-4" />
            Filtros
          </Button>
        </div>
      </div>

      {/* Métricas Principais */}
      {metrics && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Alunos</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.totalStudents}</div>
              <p className="text-xs text-muted-foreground">
                +{metrics.growthRate}% este mês
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Turmas Ativas</CardTitle>
              <GraduationCap className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.activeClasses}</div>
              <p className="text-xs text-muted-foreground">
                em funcionamento
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Frequência Média</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.averageAttendance}%</div>
              <p className="text-xs text-muted-foreground">
                +3% vs mês anterior
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Receita Mensal</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                R$ {metrics.monthlyRevenue.toLocaleString('pt-BR')}
              </div>
              <p className="text-xs text-muted-foreground">
                +8% vs mês anterior
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Crescimento</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">+{metrics.growthRate}%</div>
              <p className="text-xs text-muted-foreground">
                crescimento mensal
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs defaultValue="attendance" className="space-y-4">
        <TabsList>
          <TabsTrigger value="attendance">Frequência</TabsTrigger>
          <TabsTrigger value="students">Alunos</TabsTrigger>
          <TabsTrigger value="financial">Financeiro</TabsTrigger>
        </TabsList>

        <TabsContent value="attendance" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Relatório de Frequência</CardTitle>
                  <CardDescription>
                    Análise da frequência por período
                  </CardDescription>
                </div>
                <Button onClick={() => handleExportReport('frequência')} variant="outline">
                  <Download className="mr-2 h-4 w-4" />
                  Exportar
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Período</TableHead>
                    <TableHead>Total de Aulas</TableHead>
                    <TableHead>Frequência Média</TableHead>
                    <TableHead>Taxa de Presença</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {attendanceData.map((data, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{data.month}</TableCell>
                      <TableCell>{data.totalClasses}</TableCell>
                      <TableCell>{data.averageAttendance} alunos</TableCell>
                      <TableCell>
                        <Badge className={getAttendanceColor(data.attendanceRate)}>
                          {data.attendanceRate}%
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="students" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Relatório de Alunos</CardTitle>
                  <CardDescription>
                    Desempenho individual dos alunos
                  </CardDescription>
                </div>
                <Button onClick={() => handleExportReport('alunos')} variant="outline">
                  <Download className="mr-2 h-4 w-4" />
                  Exportar
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Turma</TableHead>
                    <TableHead>Taxa de Frequência</TableHead>
                    <TableHead>Última Presença</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {studentData.map((student) => (
                    <TableRow key={student.id}>
                      <TableCell className="font-medium">{student.name}</TableCell>
                      <TableCell>{student.class}</TableCell>
                      <TableCell>
                        <Badge className={getAttendanceColor(student.attendanceRate)}>
                          {student.attendanceRate}%
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {new Date(student.lastAttendance).toLocaleDateString('pt-BR')}
                      </TableCell>
                      <TableCell>{getStatusBadge(student.status)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="financial" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Relatório Financeiro</CardTitle>
                  <CardDescription>
                    Receitas, despesas e lucros por período
                  </CardDescription>
                </div>
                <Button onClick={() => handleExportReport('financeiro')} variant="outline">
                  <Download className="mr-2 h-4 w-4" />
                  Exportar
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Período</TableHead>
                    <TableHead>Receita</TableHead>
                    <TableHead>Despesas</TableHead>
                    <TableHead>Lucro</TableHead>
                    <TableHead>Alunos</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {financialData.map((data, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{data.month}</TableCell>
                      <TableCell className="text-green-600">
                        R$ {data.revenue.toLocaleString('pt-BR')}
                      </TableCell>
                      <TableCell className="text-red-600">
                        R$ {data.expenses.toLocaleString('pt-BR')}
                      </TableCell>
                      <TableCell className="font-medium">
                        R$ {data.profit.toLocaleString('pt-BR')}
                      </TableCell>
                      <TableCell>{data.studentsCount}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}