import { GamificationSystem } from '@/components/gamification/GamificationSystem';

export default function GamificationPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Sistema de Gamificação</h1>
        <p className="text-gray-600 mt-2">
          Acompanhe seu progresso, conquiste badges e veja seu ranking
        </p>
      </div>
      
      <GamificationSystem />
    </div>
  );
}