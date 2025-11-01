'use client';

import { MessageSquare, Settings, Users } from 'lucide-react';

interface ChatSystemProps {
  className?: string;
}

export function ChatSystem({ className = '' }: ChatSystemProps) {
  return (
    <div className={`bg-white rounded-lg shadow-sm border ${className}`}>
      <div className="flex flex-col items-center justify-center h-[600px] p-8 text-center">
        <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mb-6">
          <MessageSquare className="h-10 w-10 text-blue-600" />
        </div>
        
        <h3 className="text-2xl font-bold text-gray-900 mb-4">
          Sistema de Chat em Desenvolvimento
        </h3>
        
        <p className="text-gray-600 mb-6 max-w-md">
          Estamos trabalhando para trazer um sistema completo de comunicação para você.
          Em breve você poderá conversar com instrutores, alunos e participar de grupos da sua modalidade.
        </p>
        
        <div className="flex items-center space-x-6 text-sm text-gray-500">
          <div className="flex items-center space-x-2">
            <Users className="h-4 w-4" />
            <span>Chats em Grupo</span>
          </div>
          <div className="flex items-center space-x-2">
            <MessageSquare className="h-4 w-4" />
            <span>Mensagens Privadas</span>
          </div>
          <div className="flex items-center space-x-2">
            <Settings className="h-4 w-4" />
            <span>Configurações Avançadas</span>
          </div>
        </div>
        
        <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-blue-800 text-sm font-medium">
            💡 Novidade em breve! Fique atento às atualizações.
          </p>
        </div>
      </div>
    </div>
  );
}

