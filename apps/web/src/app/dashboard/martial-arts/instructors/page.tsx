'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users } from 'lucide-react';

export default function InstructorsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Instrutores</h1>
          <p className="text-gray-600 mt-2">
            Gerencie os instrutores da instituição
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Instrutores</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Funcionalidade de instrutores em desenvolvimento.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}