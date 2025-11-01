"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Star, Plus, Eye, Edit, Trash2, Award, Calendar, User, Search } from "lucide-react";
import { toast } from "sonner";
import { apiService } from "@/lib/api";
import { useMartialArtsContext } from "@/contexts/MartialArtsContext";

interface Evaluation {
  id: string;
  title: string;
  description: string | null;
  evaluationType: 'GRADUATION' | 'PERFORMANCE' | 'TECHNIQUE' | 'KNOWLEDGE';
  maxScore: number;
  passingScore: number;
  isActive: boolean;
  createdAt: string;
  createdBy: {
    id: string;
    name: string;
    email: string;
  };
  criteria: Array<{
    id: string;
    name: string;
    description: string | null;
    weight: number;
    maxPoints: number;
    evaluationScale: 'NUMERIC' | 'LETTER' | 'PASS_FAIL' | 'CUSTOM';
    orderIndex: number;
  }>;
  _count: {
    results: number;
  };
}

interface Student {
  id: string;
  name: string;
  class: string;
  currentBelt: string;
}

export default function EvaluationsPage() {
  const { selectedModality } = useMartialArtsContext();
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [filteredEvaluations, setFilteredEvaluations] = useState<Evaluation[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedEvaluation, setSelectedEvaluation] = useState<Evaluation | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Form states
  const [newEvaluation, setNewEvaluation] = useState({
    title: "",
    description: "",
    evaluationType: "PERFORMANCE" as const,
    maxScore: 100,
    passingScore: 70,
    criteria: [
      { name: "Técnicas Básicas", description: "", weight: 1, maxPoints: 20, evaluationScale: "NUMERIC" as const },
      { name: "Condicionamento Físico", description: "", weight: 1, maxPoints: 20, evaluationScale: "NUMERIC" as const },
      { name: "Disciplina", description: "", weight: 1, maxPoints: 20, evaluationScale: "NUMERIC" as const },
      { name: "Conhecimento Teórico", description: "", weight: 1, maxPoints: 20, evaluationScale: "NUMERIC" as const },
      { name: "Aplicação Prática", description: "", weight: 1, maxPoints: 20, evaluationScale: "NUMERIC" as const }
    ]
  });

  const loadEvaluations = async () => {
    if (!selectedModality?.id) return;
    
    try {
      setLoading(true);
      const response = await apiService.getEvaluations(selectedModality.id);
      setEvaluations(response.evaluations);
    } catch (error) {
      console.error('Erro ao carregar avaliações:', error);
      toast.error('Erro ao carregar avaliações');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvaluations();
  }, [selectedModality?.id]);

  useEffect(() => {
    let filtered = evaluations;

    if (searchTerm) {
      filtered = filtered.filter(evaluation =>
        evaluation.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        evaluation.createdBy.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter(evaluation => evaluation.isActive === (statusFilter === "active"));
    }

    if (typeFilter !== "all") {
      filtered = filtered.filter(evaluation => evaluation.evaluationType === typeFilter);
    }

    setFilteredEvaluations(filtered);
  }, [evaluations, searchTerm, statusFilter, typeFilter]);

  const handleCreateEvaluation = async () => {
    if (!selectedModality?.id) {
      toast.error("Modalidade não selecionada");
      return;
    }

    if (!newEvaluation.title.trim()) {
      toast.error("Título é obrigatório");
      return;
    }

    try {
      await apiService.createEvaluation({
        title: newEvaluation.title,
        description: newEvaluation.description || undefined,
        evaluationType: newEvaluation.evaluationType,
        modalityId: selectedModality.id,
        maxScore: newEvaluation.maxScore,
        passingScore: newEvaluation.passingScore,
        criteria: newEvaluation.criteria
      });

      setIsCreateModalOpen(false);
      resetForm();
      toast.success("Avaliação criada com sucesso!");
      loadEvaluations(); // Recarregar a lista
    } catch (error) {
      console.error('Erro ao criar avaliação:', error);
      toast.error('Erro ao criar avaliação');
    }
  };

  const resetForm = () => {
    setNewEvaluation({
      title: "",
      description: "",
      evaluationType: "PERFORMANCE",
      maxScore: 100,
      passingScore: 70,
      criteria: [
        { name: "Técnicas Básicas", description: "", weight: 1, maxPoints: 20, evaluationScale: "NUMERIC" },
        { name: "Condicionamento Físico", description: "", weight: 1, maxPoints: 20, evaluationScale: "NUMERIC" },
        { name: "Disciplina", description: "", weight: 1, maxPoints: 20, evaluationScale: "NUMERIC" },
        { name: "Conhecimento Teórico", description: "", weight: 1, maxPoints: 20, evaluationScale: "NUMERIC" },
        { name: "Aplicação Prática", description: "", weight: 1, maxPoints: 20, evaluationScale: "NUMERIC" }
      ]
    });
  };

  const handleEditEvaluation = (evaluation: Evaluation) => {
    setSelectedEvaluation(evaluation);
    setNewEvaluation({
      title: evaluation.title,
      description: evaluation.description || "",
      evaluationType: evaluation.evaluationType,
      maxScore: evaluation.maxScore,
      passingScore: evaluation.passingScore,
      criteria: evaluation.criteria.map(c => ({
        name: c.name,
        description: c.description || "",
        weight: c.weight,
        maxPoints: c.maxPoints,
        evaluationScale: c.evaluationScale
      }))
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateEvaluation = async () => {
    if (!selectedEvaluation) return;

    try {
      await apiService.updateEvaluation(selectedEvaluation.id, {
        title: newEvaluation.title,
        description: newEvaluation.description || undefined,
        evaluationType: newEvaluation.evaluationType,
        maxScore: newEvaluation.maxScore,
        passingScore: newEvaluation.passingScore
      });

      setIsEditModalOpen(false);
      setSelectedEvaluation(null);
      resetForm();
      toast.success("Avaliação atualizada com sucesso!");
      loadEvaluations();
    } catch (error) {
      console.error('Erro ao atualizar avaliação:', error);
      toast.error('Erro ao atualizar avaliação');
    }
  };

  const handleDeleteEvaluation = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir esta avaliação?')) return;

    try {
      await apiService.deleteEvaluation(id);
      toast.success("Avaliação excluída com sucesso!");
      loadEvaluations();
    } catch (error) {
      console.error('Erro ao excluir avaliação:', error);
      toast.error('Erro ao excluir avaliação');
    }
  };

  const getStatusBadge = (isActive: boolean) => {
    return isActive ? 
      <Badge className="bg-green-100 text-green-800">Ativa</Badge> :
      <Badge className="bg-gray-100 text-gray-800">Inativa</Badge>;
  };

  const getTypeBadge = (type: string) => {
    switch (type) {
      case "GRADUATION":
        return <Badge className="bg-purple-100 text-purple-800">Graduação</Badge>;
      case "PERFORMANCE":
        return <Badge className="bg-blue-100 text-blue-800">Performance</Badge>;
      case "TECHNIQUE":
        return <Badge className="bg-orange-100 text-orange-800">Técnica</Badge>;
      case "KNOWLEDGE":
        return <Badge className="bg-red-100 text-red-800">Conhecimento</Badge>;
      default:
        return <Badge>{type}</Badge>;
    }
  };

  const getScoreColor = (score: number, maxScore: number) => {
    const percentage = (score / maxScore) * 100;
    if (percentage >= 80) return "text-green-600";
    if (percentage >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const renderStars = (score: number, maxScore: number) => {
    const percentage = (score / maxScore) * 100;
    const stars = Math.round(percentage / 20); // 0-5 stars
    return (
      <div className="flex">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={`h-4 w-4 ${
              i < stars ? "text-yellow-400 fill-current" : "text-gray-300"
            }`}
          />
        ))}
      </div>
    );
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
          <h1 className="text-3xl font-bold tracking-tight">Avaliações</h1>
          <p className="text-muted-foreground">
            Gerencie e acompanhe as avaliações dos seus alunos
          </p>
        </div>
        <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nova Avaliação
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Criar Nova Avaliação</DialogTitle>
              <DialogDescription>
                Preencha os dados da avaliação do aluno
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="student">Aluno</Label>
                  <Select
                    value={newEvaluation.studentId}
                    onValueChange={(value) => setNewEvaluation({...newEvaluation, studentId: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione um aluno" />
                    </SelectTrigger>
                    <SelectContent>
                      {students.map((student) => (
                        <SelectItem key={student.id} value={student.id}>
                          {student.name} - {student.class}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="type">Tipo de Avaliação</Label>
                  <Select
                    value={newEvaluation.evaluationType}
                    onValueChange={(value: any) => setNewEvaluation({...newEvaluation, evaluationType: value})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="MONTHLY">Mensal</SelectItem>
                      <SelectItem value="QUARTERLY">Trimestral</SelectItem>
                      <SelectItem value="ANNUAL">Anual</SelectItem>
                      <SelectItem value="BELT_TEST">Teste de Faixa</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="date">Data da Avaliação</Label>
                <Input
                  id="date"
                  type="date"
                  value={newEvaluation.date}
                  onChange={(e) => setNewEvaluation({...newEvaluation, date: e.target.value})}
                />
              </div>
              <div className="space-y-4">
                <Label>Habilidades Avaliadas</Label>
                {newEvaluation.skills.map((skill, index) => (
                  <div key={index} className="border rounded-lg p-4 space-y-2">
                    <div className="flex justify-between items-center">
                      <Label className="font-medium">{skill.skill}</Label>
                      <div className="flex items-center space-x-2">
                        <Input
                          type="number"
                          min="0"
                          max={skill.maxScore}
                          value={skill.score}
                          onChange={(e) => {
                            const newSkills = [...newEvaluation.skills];
                            newSkills[index].score = parseInt(e.target.value) || 0;
                            setNewEvaluation({...newEvaluation, skills: newSkills});
                          }}
                          className="w-20"
                        />
                        <span>/ {skill.maxScore}</span>
                      </div>
                    </div>
                    <Textarea
                      placeholder="Observações sobre esta habilidade..."
                      value={skill.notes}
                      onChange={(e) => {
                        const newSkills = [...newEvaluation.skills];
                        newSkills[index].notes = e.target.value;
                        setNewEvaluation({...newEvaluation, skills: newSkills});
                      }}
                      className="text-sm"
                    />
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Observações Gerais</Label>
                <Textarea
                  id="notes"
                  placeholder="Observações gerais sobre a avaliação..."
                  value={newEvaluation.notes}
                  onChange={(e) => setNewEvaluation({...newEvaluation, notes: e.target.value})}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleCreateEvaluation}>
                Criar Avaliação
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filtros */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por aluno ou turma..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os Status</SelectItem>
                <SelectItem value="COMPLETED">Concluída</SelectItem>
                <SelectItem value="SCHEDULED">Agendada</SelectItem>
                <SelectItem value="PENDING">Pendente</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os Tipos</SelectItem>
                <SelectItem value="MONTHLY">Mensal</SelectItem>
                <SelectItem value="QUARTERLY">Trimestral</SelectItem>
                <SelectItem value="ANNUAL">Anual</SelectItem>
                <SelectItem value="BELT_TEST">Teste de Faixa</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Lista de Avaliações */}
      <Card>
        <CardHeader>
          <CardTitle>Avaliações Registradas</CardTitle>
          <CardDescription>
            {filteredEvaluations.length} avaliação(ões) encontrada(s)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Aluno</TableHead>
                <TableHead>Turma</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Data</TableHead>
                <TableHead>Pontuação</TableHead>
                <TableHead>Desempenho</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEvaluations.map((evaluation) => (
                <TableRow key={evaluation.id}>
                  <TableCell className="font-medium">
                    <div className="flex items-center space-x-2">
                      <User className="h-4 w-4" />
                      <span>{evaluation.studentName}</span>
                    </div>
                  </TableCell>
                  <TableCell>{evaluation.class}</TableCell>
                  <TableCell>{getTypeBadge(evaluation.evaluationType)}</TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4" />
                      <span>{new Date(evaluation.date).toLocaleDateString('pt-BR')}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className={getScoreColor(evaluation.score, evaluation.maxScore)}>
                      {evaluation.score}/{evaluation.maxScore}
                    </span>
                  </TableCell>
                  <TableCell>
                    {renderStars(evaluation.score, evaluation.maxScore)}
                  </TableCell>
                  <TableCell>{getStatusBadge(evaluation.status)}</TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedEvaluation(evaluation);
                          setIsViewModalOpen(true);
                        }}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteEvaluation(evaluation.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Modal de Visualização */}
      <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {selectedEvaluation && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center space-x-2">
                  <Award className="h-5 w-5" />
                  <span>Avaliação - {selectedEvaluation.studentName}</span>
                </DialogTitle>
                <DialogDescription>
                  {getTypeBadge(selectedEvaluation.evaluationType)} • {new Date(selectedEvaluation.date).toLocaleDateString('pt-BR')}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium">Pontuação Total</Label>
                    <div className="text-2xl font-bold">
                      <span className={getScoreColor(selectedEvaluation.score, selectedEvaluation.maxScore)}>
                        {selectedEvaluation.score}/{selectedEvaluation.maxScore}
                      </span>
                    </div>
                    <div className="mt-1">
                      {renderStars(selectedEvaluation.score, selectedEvaluation.maxScore)}
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Status</Label>
                    <div className="mt-2">
                      {getStatusBadge(selectedEvaluation.status)}
                    </div>
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium mb-3 block">Detalhamento por Habilidade</Label>
                  <div className="space-y-3">
                    {selectedEvaluation.skills.map((skill, index) => (
                      <div key={index} className="border rounded-lg p-4">
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-medium">{skill.skill}</span>
                          <div className="flex items-center space-x-2">
                            <span className={getScoreColor(skill.score, skill.maxScore)}>
                              {skill.score}/{skill.maxScore}
                            </span>
                            {renderStars(skill.score, skill.maxScore)}
                          </div>
                        </div>
                        {skill.notes && (
                          <p className="text-sm text-muted-foreground">{skill.notes}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {selectedEvaluation.notes && (
                  <div>
                    <Label className="text-sm font-medium">Observações Gerais</Label>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {selectedEvaluation.notes}
                    </p>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}