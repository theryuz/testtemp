"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, Play, CheckCircle, Clock, Search, Star, Lock } from "lucide-react";
import { toast } from "sonner";
import { apiService } from "@/lib/api";
import { useMartialArtsContext } from "@/contexts/MartialArtsContext";
import { useRouter } from "next/navigation";

interface LearningModule {
  id: string;
  title: string;
  description: string;
  requiredLevel: string;
  orderIndex: number;
  lessons: Array<{
    id: string;
    title: string;
    orderIndex: number;
    isCompleted: boolean;
    hasVideo: boolean;
  }>;
  isUnlocked: boolean;
  progress: {
    completedLessons: number;
    totalLessons: number;
    percentage: number;
  };
}

interface RecentActivity {
  id: string;
  title: string;
  type: "lesson" | "quiz" | "practice";
  date: string;
  progress: number;
}

export default function LearnPage() {
  const { selectedModality } = useMartialArtsContext();
  const router = useRouter();
  const [modules, setModules] = useState<LearningModule[]>([]);
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadModules = async () => {
    if (!selectedModality?.id) return;
    
    try {
      setLoading(true);
      setError(null);
      const response = await apiService.getEducationalModules(selectedModality.id);
      setModules(response.modules);
      
      // Simular atividade recente por enquanto
      setRecentActivity([
        {
          id: "1",
          title: "Última lição estudada",
          type: "lesson",
          date: new Date().toISOString(),
          progress: 100
        }
      ]);
    } catch (err) {
      console.error('Erro ao carregar módulos:', err);
      setError('Erro ao carregar módulos educacionais');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadModules();
  }, [selectedModality?.id]);

  const categories = ["all", "Técnicas", "Teoria", "Condicionamento"];

  const filteredModules = modules.filter(module => {
    const matchesSearch = module.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         module.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "all" || module.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleStartModule = async (moduleId: string) => {
    try {
      const module = modules.find(m => m.id === moduleId);
      if (!module) return;
      
      if (!module.isUnlocked) {
        toast({
          title: "Módulo bloqueado",
          description: "Complete os módulos anteriores para desbloquear este.",
          variant: "destructive"
        });
        return;
      }
      
      // Navegar para a primeira lição do módulo
      const firstLesson = module.lessons.find(l => !l.isCompleted) || module.lessons[0];
      if (firstLesson) {
        router.push(`/dashboard/martial-arts/learn/modules/${moduleId}/lessons/${firstLesson.id}`);
      }
    } catch (error) {
      console.error('Erro ao iniciar módulo:', error);
      toast({
        title: "Erro",
        description: "Não foi possível iniciar o módulo.",
        variant: "destructive"
      });
    }
  };

  const handleContinueModule = async (moduleId: string) => {
    try {
      const module = modules.find(m => m.id === moduleId);
      if (!module) return;
      
      // Encontrar a próxima lição não completada
      const nextLesson = module.lessons.find(l => !l.isCompleted);
      if (nextLesson) {
        router.push(`/dashboard/martial-arts/learn/modules/${moduleId}/lessons/${nextLesson.id}`);
      } else {
        // Se todas as lições estão completas, ir para a primeira para revisão
        router.push(`/dashboard/martial-arts/learn/modules/${moduleId}/lessons/${module.lessons[0].id}`);
      }
    } catch (error) {
      console.error('Erro ao continuar módulo:', error);
      toast({
        title: "Erro",
        description: "Não foi possível continuar o módulo.",
        variant: "destructive"
      });
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Iniciante":
        return "bg-green-100 text-green-800";
      case "Intermediário":
        return "bg-yellow-100 text-yellow-800";
      case "Avançado":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "lesson":
        return <BookOpen className="h-4 w-4" />;
      case "quiz":
        return <CheckCircle className="h-4 w-4" />;
      case "practice":
        return <Play className="h-4 w-4" />;
      default:
        return <BookOpen className="h-4 w-4" />;
    }
  };

  const overallProgress = Math.round(
    modules.reduce((sum, module) => sum + module.progress, 0) / modules.length
  );

  const completedModules = modules.filter(m => m.completed).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando módulos...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <p className="text-destructive mb-4">{error}</p>
          <Button onClick={loadModules} variant="outline">
            Tentar novamente
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Aprender</h1>
          <p className="text-muted-foreground">
            Continue sua jornada de aprendizado nas artes marciais
          </p>
        </div>
      </div>

      {/* Estatísticas de Progresso */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Progresso Geral</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overallProgress}%</div>
            <Progress value={overallProgress} className="mt-2" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Módulos Concluídos</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedModules}</div>
            <p className="text-xs text-muted-foreground">
              de {modules.length} módulos
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tempo Total</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12h</div>
            <p className="text-xs text-muted-foreground">
              tempo de estudo
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sequência</CardTitle>
            <Star className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">7</div>
            <p className="text-xs text-muted-foreground">
              dias consecutivos
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="modules" className="space-y-4">
        <TabsList>
          <TabsTrigger value="modules">Módulos de Aprendizado</TabsTrigger>
          <TabsTrigger value="activity">Atividade Recente</TabsTrigger>
        </TabsList>

        <TabsContent value="modules" className="space-y-4">
          {/* Filtros */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex items-center space-x-2 flex-1">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar módulos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-sm"
              />
            </div>
            <div className="flex space-x-2">
              {categories.map((category) => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(category)}
                >
                  {category === "all" ? "Todos" : category}
                </Button>
              ))}
            </div>
          </div>

          {/* Lista de Módulos */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredModules.map((module) => (
              <Card key={module.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{module.title}</CardTitle>
                      <CardDescription className="mt-1">
                        {module.description}
                      </CardDescription>
                    </div>
                    {module.completed && (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <Badge variant={module.isUnlocked ? "secondary" : "outline"}>
                        {module.isUnlocked ? module.requiredLevel : "Bloqueado"}
                      </Badge>
                      {!module.isUnlocked && (
                        <Lock className="h-4 w-4 text-muted-foreground" />
                      )}
                    </div>
                    
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-muted-foreground">{module.lessons.length} lições</span>
                      <span className="text-muted-foreground">
                        Ordem: {module.orderIndex}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-sm">
                        <span>Progresso</span>
                        <span>{module.progress.percentage}%</span>
                      </div>
                      <Progress value={module.progress.percentage} />
                      <div className="text-xs text-muted-foreground">
                        {module.progress.completedLessons} de {module.progress.totalLessons} lições concluídas
                      </div>
                    </div>

                    <Button 
                      className="w-full" 
                      disabled={!module.isUnlocked}
                      variant={!module.isUnlocked || module.progress.percentage === 100 ? "outline" : "default"}
                      onClick={() => 
                        module.progress.percentage > 0 
                          ? handleContinueModule(module.id)
                          : handleStartModule(module.id)
                      }
                    >
                      {!module.isUnlocked ? (
                        <>
                          <Lock className="h-4 w-4 mr-2" />
                          Bloqueado
                        </>
                      ) : module.progress.percentage === 100 ? (
                        "Revisar"
                      ) : module.progress.percentage > 0 ? (
                        "Continuar"
                      ) : (
                        "Iniciar"
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredModules.length === 0 && (
            <div className="text-center py-8">
              <p className="text-muted-foreground">Nenhum módulo encontrado</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="activity" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Atividade Recente</CardTitle>
              <CardDescription>
                Suas últimas atividades de aprendizado
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-center space-x-4 p-4 border rounded-lg">
                    <div className="flex-shrink-0">
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium">{activity.title}</h4>
                      <p className="text-sm text-muted-foreground">
                        {new Date(activity.date).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Progress value={activity.progress} className="w-20" />
                      <span className="text-sm text-muted-foreground">
                        {activity.progress}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}