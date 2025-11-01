"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useSearchParams, useRouter } from "next/navigation";
import { apiService } from "@/lib/api";
import { toast } from "sonner";
import Link from "next/link";

export default function FormularioTurma() {
  const params = useSearchParams();
  const router = useRouter();

  const organizationSlug = params.get("organizationSlug");

  const [dados, setDados] = useState({
    name: "",
    description: "",
    startTime: "",
    endTime: "",
    weekdays: [] as string[],
  });

  const [loading, setLoading] = useState(false);
  const [organization, setOrganization] = useState<any>(null);
  const [errosCampos, setErrosCampos] = useState<Record<string, string>>({});

  useEffect(() => {
    if (organizationSlug) {
      loadOrganization();
    }
  }, [organizationSlug]);

  const loadOrganization = async () => {
    try {
      const response = await apiService.getOrganization(organizationSlug!);
      setOrganization(response.organization);
    } catch (error) {
      console.error('Erro ao carregar organização:', error);
      toast.error('Erro ao carregar organização');
    }
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    setDados((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleWeekdayChange = (weekday: string, checked: boolean) => {
    setDados((prev) => ({
      ...prev,
      weekdays: checked
        ? [...prev.weekdays, weekday]
        : prev.weekdays.filter((day) => day !== weekday),
    }));
  };

  if (!organizationSlug) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold">Organização não encontrada</h1>
        <Button onClick={() => router.push("/dashboard/admin/turmas")}>
          Voltar
        </Button>
      </div>
    );
  }

  const salvar = async () => {
    if (!dados.name || !dados.description || !dados.startTime || !dados.endTime || dados.weekdays.length === 0) {
      const erros: Record<string, string> = {};
      if (!dados.name) erros.name = "Nome da turma é obrigatório";
      if (!dados.description) erros.description = "Descrição é obrigatória";
      if (!dados.startTime) erros.startTime = "Horário de início é obrigatório";
      if (!dados.endTime) erros.endTime = "Horário de fim é obrigatório";
      if (dados.weekdays.length === 0) erros.weekdays = "Pelo menos um dia da semana é obrigatório";
      setErrosCampos(erros);
      return;
    }

    setLoading(true);
    try {
      await apiService.createTeam(organizationSlug!, {
        name: dados.name,
        description: dados.description,
        startTime: dados.startTime,
        endTime: dados.endTime,
        weekdays: dados.weekdays,
      });
      
      toast.success('Turma criada com sucesso!');
      router.push('/dashboard/admin/turmas');
    } catch (error) {
      console.error('Erro ao criar turma:', error);
      toast.error('Erro ao criar turma');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Nova Turma</h1>
      {organization && (
        <p className="text-gray-600 mb-4">Organização: {organization.name}</p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <Label htmlFor="name">Nome da Turma</Label>
          <Input
            id="name"
            name="name"
            value={dados.name}
            onChange={handleChange}
            placeholder="Ex: Turma Infantil A"
          />
          {errosCampos.name && (
            <p className="text-red-500 text-sm mt-1">{errosCampos.name}</p>
          )}
        </div>

        <div className="md:col-span-2">
          <Label htmlFor="description">Descrição</Label>
          <textarea
            id="description"
            name="description"
            value={dados.description}
            onChange={handleChange}
            className="w-full p-2 border rounded h-24"
            placeholder="Descrição da turma"
          />
          {errosCampos.description && (
            <p className="text-red-500 text-sm mt-1">{errosCampos.description}</p>
          )}
        </div>

        <div>
          <Label htmlFor="startTime">Horário de Início</Label>
          <Input
            id="startTime"
            name="startTime"
            type="time"
            value={dados.startTime}
            onChange={handleChange}
          />
          {errosCampos.startTime && (
            <p className="text-red-500 text-sm mt-1">{errosCampos.startTime}</p>
          )}
        </div>

        <div>
          <Label htmlFor="endTime">Horário de Fim</Label>
          <Input
            id="endTime"
            name="endTime"
            type="time"
            value={dados.endTime}
            onChange={handleChange}
          />
          {errosCampos.endTime && (
            <p className="text-red-500 text-sm mt-1">{errosCampos.endTime}</p>
          )}
        </div>

        <div className="md:col-span-2">
          <Label>Dias da Semana</Label>
          <div className="grid grid-cols-3 md:grid-cols-7 gap-2 mt-2">
            {[
              { value: 'MONDAY', label: 'Segunda' },
              { value: 'TUESDAY', label: 'Terça' },
              { value: 'WEDNESDAY', label: 'Quarta' },
              { value: 'THURSDAY', label: 'Quinta' },
              { value: 'FRIDAY', label: 'Sexta' },
              { value: 'SATURDAY', label: 'Sábado' },
              { value: 'SUNDAY', label: 'Domingo' },
            ].map((day) => (
              <label key={day.value} className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={dados.weekdays.includes(day.value)}
                  onChange={(e) => handleWeekdayChange(day.value, e.target.checked)}
                  className="rounded"
                />
                <span className="text-sm">{day.label}</span>
              </label>
            ))}
          </div>
          {errosCampos.weekdays && (
            <p className="text-red-500 text-sm mt-1">{errosCampos.weekdays}</p>
          )}
        </div>
      </div>

      <div className="flex gap-4 mt-8">
        <Button 
          onClick={salvar} 
          className="bg-blue-600 hover:bg-blue-700"
          disabled={loading}
        >
          {loading ? 'Salvando...' : 'Salvar Turma'}
        </Button>
        <Link href="/dashboard/admin/turmas">
          <Button variant="outline" disabled={loading}>Cancelar</Button>
        </Link>
      </div>
    </div>
  );
}
