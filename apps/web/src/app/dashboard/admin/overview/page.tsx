"use client";

import LayoutContainer from "@/components/LayoutContainer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminOverview() {
  return (
    <LayoutContainer>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Visão Geral - Admin Geral</h1>

        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Total de Instituições</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">6</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Total de Professores</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">18</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Total de Alunos</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">312</p>
              <p className="text-sm text-muted-foreground">
                250 ativos, 62 inativos
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </LayoutContainer>
  );
}
