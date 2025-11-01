import { ChatSystem } from '@/components/chat/ChatSystem';

export default function ChatPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Sistema de Comunicação</h1>
        <p className="text-gray-600 mt-2">
          Converse com instrutores, alunos e participe de grupos da sua modalidade
        </p>
      </div>
      
      <ChatSystem />
    </div>
  );
}