'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

export default function TurmaEditPage() {
  const router = useRouter();

  useEffect(() => {
    // Redireciona para a nova página de turmas no sistema de artes marciais
    router.replace('/dashboard/martial-arts/classes');
  }, [router]);

  return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
        <p className="text-muted-foreground">Redirecionando para o novo sistema...</p>
      </div>
    </div>
  );
}
