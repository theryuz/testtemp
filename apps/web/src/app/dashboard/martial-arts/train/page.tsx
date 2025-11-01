"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dumbbell, Timer, Target, TrendingUp, Play, Pause, RotateCcw } from "lucide-react";
import { toast } from "sonner";

interface WorkoutSession {
  id: string;
  name: string;
  duration: number;
  exercises: Exercise[];
  difficulty: "Fácil" | "Médio" | "Difícil";
  category: string;
  completed: boolean;
}

interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps?: number;
  duration?: number;
  rest: number;
  completed: boolean;
}

interface TrainingStats {
  totalWorkouts: number;
  totalTime: number;
  weeklyGoal: number;
  weeklyProgress: number;
  streak: number;
}

export default function TrainPage() {
  const [workoutSessions, setWorkoutSessions] = useState<WorkoutSession[]>([]);
  const [stats, setStats] = useState<TrainingStats | null>(null);
  const [activeWorkout, setActiveWorkout] = useState<WorkoutSession | null>(null);
  const [currentExercise, setCurrentExercise] = useState(0);
  const [isTraining, setIsTraining] = useState(false);
  const [timer, setTimer] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simular carregamento de dados
    setTimeout(() => {
      setStats({
        totalWorkouts: 45,
        totalTime: 2340, // em minutos
        weeklyGoal: 300, // em minutos
        weeklyProgress: 180, // em minutos
        streak: 5
      });

      setWorkoutSessions([
        {
          id: "1",
          name: "Treino de Força Básico",
          duration: 30,
          difficulty: "Fácil",
          category: "Força",
          completed: false,
          exercises: [
            {
              id: "1",
              name: "Flexões",
              sets: 3,
              reps: 10,
              rest: 60,
              completed: false
            },
            {
              id: "2",
              name: "Agachamentos",
              sets: 3,
              reps: 15,
              rest: 60,
              completed: false
            },
            {
              id: "3",
              name: "Prancha",
              sets: 3,
              duration: 30,
              rest: 45,
              completed: false
            }
          ]
        },
        {
          id: "2",
          name: "Cardio Intenso",
          duration: 25,
          difficulty: "Médio",
          category: "Cardio",
          completed: false,
          exercises: [
            {
              id: "1",
              name: "Burpees",
              sets: 4,
              reps: 8,
              rest: 45,
              completed: false
            },
            {
              id: "2",
              name: "Mountain Climbers",
              sets: 3,
              duration: 45,
              rest: 60,
              completed: false
            },
            {
              id: "3",
              name: "Jumping Jacks",
              sets: 3,
              reps: 20,
              rest: 30,
              completed: false
            }
          ]
        },
        {
          id: "3",
          name: "Flexibilidade e Mobilidade",
          duration: 20,
          difficulty: "Fácil",
          category: "Flexibilidade",
          completed: true,
          exercises: [
            {
              id: "1",
              name: "Alongamento de Pernas",
              sets: 2,
              duration: 30,
              rest: 15,
              completed: true
            },
            {
              id: "2",
              name: "Rotação de Braços",
              sets: 2,
              reps: 10,
              rest: 15,
              completed: true
            }
          ]
        }
      ]);
      setLoading(false);
    }, 1000);
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTraining) {
      interval = setInterval(() => {
        setTimer(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTraining]);

  const handleStartWorkout = (workout: WorkoutSession) => {
    setActiveWorkout(workout);
    setCurrentExercise(0);
    setTimer(0);
    setIsTraining(true);
    toast.success(`Iniciando ${workout.name}`);
  };

  const handlePauseWorkout = () => {
    setIsTraining(!isTraining);
    toast.info(isTraining ? "Treino pausado" : "Treino retomado");
  };

  const handleStopWorkout = () => {
    setActiveWorkout(null);
    setIsTraining(false);
    setTimer(0);
    setCurrentExercise(0);
    toast.info("Treino finalizado");
  };

  const handleCompleteExercise = () => {
    if (activeWorkout && currentExercise < activeWorkout.exercises.length - 1) {
      setCurrentExercise(prev => prev + 1);
      toast.success("Exercício concluído!");
    } else {
      // Workout completo
      toast.success("Parabéns! Treino concluído!");
      handleStopWorkout();
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Fácil":
        return "bg-green-100 text-green-800";
      case "Médio":
        return "bg-yellow-100 text-yellow-800";
      case "Difícil":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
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
          <h1 className="text-3xl font-bold tracking-tight">Treinar</h1>
          <p className="text-muted-foreground">
            Mantenha-se em forma com treinos personalizados
          </p>
        </div>
      </div>

      {/* Estatísticas */}
      {stats && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Treinos</CardTitle>
              <Dumbbell className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalWorkouts}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Tempo Total</CardTitle>
              <Timer className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{Math.floor(stats.totalTime / 60)}h</div>
              <p className="text-xs text-muted-foreground">
                {stats.totalTime % 60}min adicionais
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Meta Semanal</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {Math.round((stats.weeklyProgress / stats.weeklyGoal) * 100)}%
              </div>
              <Progress value={(stats.weeklyProgress / stats.weeklyGoal) * 100} className="mt-2" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Sequência</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.streak}</div>
              <p className="text-xs text-muted-foreground">
                dias consecutivos
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Treino Ativo */}
      {activeWorkout && (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle className="text-blue-900">{activeWorkout.name}</CardTitle>
                <CardDescription className="text-blue-700">
                  Exercício {currentExercise + 1} de {activeWorkout.exercises.length}
                </CardDescription>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-blue-900">{formatTime(timer)}</div>
                <p className="text-sm text-blue-700">tempo decorrido</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {activeWorkout.exercises[currentExercise] && (
              <div className="space-y-4">
                <div className="text-center">
                  <h3 className="text-xl font-semibold text-blue-900">
                    {activeWorkout.exercises[currentExercise].name}
                  </h3>
                  <div className="flex justify-center space-x-4 mt-2 text-blue-700">
                    <span>{activeWorkout.exercises[currentExercise].sets} séries</span>
                    {activeWorkout.exercises[currentExercise].reps && (
                      <span>{activeWorkout.exercises[currentExercise].reps} repetições</span>
                    )}
                    {activeWorkout.exercises[currentExercise].duration && (
                      <span>{activeWorkout.exercises[currentExercise].duration}s duração</span>
                    )}
                    <span>{activeWorkout.exercises[currentExercise].rest}s descanso</span>
                  </div>
                </div>
                
                <Progress 
                  value={((currentExercise + 1) / activeWorkout.exercises.length) * 100} 
                  className="mt-4"
                />
                
                <div className="flex justify-center space-x-2">
                  <Button onClick={handlePauseWorkout} variant="outline">
                    {isTraining ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    {isTraining ? "Pausar" : "Continuar"}
                  </Button>
                  <Button onClick={handleCompleteExercise}>
                    Concluir Exercício
                  </Button>
                  <Button onClick={handleStopWorkout} variant="destructive">
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Parar Treino
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="workouts" className="space-y-4">
        <TabsList>
          <TabsTrigger value="workouts">Treinos Disponíveis</TabsTrigger>
          <TabsTrigger value="history">Histórico</TabsTrigger>
        </TabsList>

        <TabsContent value="workouts" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {workoutSessions.map((workout) => (
              <Card key={workout.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{workout.name}</CardTitle>
                      <CardDescription className="mt-1">
                        {workout.exercises.length} exercícios • {workout.duration} min
                      </CardDescription>
                    </div>
                    {workout.completed && (
                      <Badge className="bg-green-100 text-green-800">Concluído</Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <Badge className={getDifficultyColor(workout.difficulty)}>
                        {workout.difficulty}
                      </Badge>
                      <Badge variant="outline">{workout.category}</Badge>
                    </div>
                    
                    <div className="space-y-2">
                      <h4 className="font-medium text-sm">Exercícios:</h4>
                      <div className="space-y-1">
                        {workout.exercises.slice(0, 3).map((exercise, index) => (
                          <div key={exercise.id} className="text-sm text-muted-foreground">
                            {index + 1}. {exercise.name}
                          </div>
                        ))}
                        {workout.exercises.length > 3 && (
                          <div className="text-sm text-muted-foreground">
                            +{workout.exercises.length - 3} mais...
                          </div>
                        )}
                      </div>
                    </div>

                    <Button 
                      className="w-full" 
                      onClick={() => handleStartWorkout(workout)}
                      disabled={!!activeWorkout}
                    >
                      <Play className="mr-2 h-4 w-4" />
                      {workout.completed ? "Repetir Treino" : "Iniciar Treino"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Histórico de Treinos</CardTitle>
              <CardDescription>
                Seus treinos realizados recentemente
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <p className="text-muted-foreground">Funcionalidade em desenvolvimento</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}