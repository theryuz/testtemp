"use client";

import { use } from "react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiService } from "@/lib/api";
import { toast } from "sonner";
//import { formatarCNPJ } from "../DataTable";
import { instituicaoSchema } from "@/schemas/instituicaoSchema";
import { CidadeIBGE } from "@/types/ibge";
import { formatarCEP } from "@/utils/formatadores";
import BotaoVoltar from "@/components/botãoVoltar";

interface Organization {
  id: string;
  name: string;
  slug: string;
  domain: string | null;
  shouldAttachUsersByDomain: boolean;
  avatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
  ownerId: string;
}

export default function PerfilInstituicao({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [errosCampos, setErrosCampos] = useState<Record<string, string>>({});
  const [editando, setEditando] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [organization, setOrganization] = useState<Organization | null>(null);

  const { id } = use(params);
  const router = useRouter();

  const [dados, setDados] = useState({
    id: "",
    name: "",
    domain: "",
    shouldAttachUsersByDomain: false,
    estado: "",
    cidade: "",
  });

  // Carregar organização da API
  useEffect(() => {
    async function loadOrganization() {
      try {
        setLoading(true);
        setError(null);
        const response = await apiService.getOrganization(id as string);
        setOrganization(response.organization);
        setDados({
          id: response.organization.id,
          name: response.organization.name,
          domain: response.organization.domain || "",
          shouldAttachUsersByDomain: response.organization.shouldAttachUsersByDomain,
          estado: "",
          cidade: "",
        });
      } catch (err) {
        console.error('Erro ao carregar organização:', err);
        setError('Organização não encontrada');
        toast.error('Erro ao carregar organização');
      } finally {
        setLoading(false);
      }
    }

    loadOrganization();
  }, [id]);

  const [estadoSelecionado, setEstadoSelecionado] = useState("");
  const [cidadeSelecionada, setCidadeSelecionada] = useState("");
  const [cidades, setCidades] = useState<string[]>([]);

  useEffect(() => {
    if (estadoSelecionado) {
      getCidadesPorUF(estadoSelecionado).then(setCidades);
    } else {
      setCidades([]);
    }
  }, [estadoSelecionado]);

  // Atualiza estado e cidade quando os dados mudarem
  useEffect(() => {
    setEstadoSelecionado(dados.estado || "");
    setCidadeSelecionada(dados.cidade || "");
  }, [dados.estado, dados.cidade]);

  const getCidadesPorUF = async (uf: string): Promise<string[]> => {
    try {
      const res = await fetch(
        `https://servicodados.ibge.gov.br/api/v1/localidades/estados/${uf}/municipios`
      );
      const dados: CidadeIBGE[] = await res.json();
      return dados.map((c) => c.nome);
    } catch (error) {
      console.error("Erro ao buscar cidades:", error);
      return [];
    }
  };

  const buscarEnderecoPorCEP = async (cep: string) => {
    try {
      const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const data = await response.json();
      if (data.erro) throw new Error("CEP inválido");

      return {
        endereco: `${data.logradouro}, ${data.bairro}`,
        cidade: data.localidade,
        estado: data.uf,
      };
    } catch (error) {
      console.error("Erro ao buscar CEP:", error);
      return null;
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    let valorProcessado: any = value;

    // Processar checkbox
    if (type === 'checkbox') {
      valorProcessado = (e.target as HTMLInputElement).checked;
    }

    setDados((prev) => ({
      ...prev,
      [name]: valorProcessado,
    }));
  };

  const cancelarEdicao = () => {
    if (organization) {
      setDados({
        id: organization.id,
        name: organization.name,
        domain: organization.domain || "",
        shouldAttachUsersByDomain: organization.shouldAttachUsersByDomain,
        estado: "",
        cidade: "",
      });
    }
    setEditando(false);
    setErrosCampos({});
  };

  const handleEstadoChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const uf = e.target.value;
    setEstadoSelecionado(uf);
    setCidadeSelecionada(""); // limpa cidade ao trocar
    setDados((prev) => ({ ...prev, estado: uf, cidade: "" }));
  };

  const handleCidadeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const cidade = e.target.value;
    setCidadeSelecionada(cidade);
    setDados((prev) => ({ ...prev, cidade }));
  };

  const salvarEdicao = async () => {
    console.log("✔ salvarEdicao foi chamada");

    try {
      setErrosCampos({});
      
      if (!organization) {
        toast.error('Organização não encontrada');
        return;
      }

      await apiService.updateOrganization(organization.slug, {
        name: dados.name,
        domain: dados.domain || undefined,
        shouldAttachUsersByDomain: dados.shouldAttachUsersByDomain,
      });

      toast.success('Organização atualizada com sucesso!');
      setEditando(false);
      
      // Recarregar dados atualizados
      const response = await apiService.getOrganization(id as string);
      setOrganization(response.organization);
      setDados({
        id: response.organization.id,
        name: response.organization.name,
        domain: response.organization.domain || "",
        shouldAttachUsersByDomain: response.organization.shouldAttachUsersByDomain,
        estado: "",
        cidade: "",
      });
    } catch (err) {
      console.error('Erro ao salvar organização:', err);
      toast.error('Erro ao atualizar organização');
    }
  };

  const handleEditarClick = () => {
    console.log("✔ clicou em Editar");
    setEditando(true);
  };

  if (loading) {
    return (
      <div className="p-8 max-w-2xl space-y-6">
        <BotaoVoltar tipoUsuario="admin" variant="secondary"></BotaoVoltar>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Carregando organização...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 max-w-2xl space-y-6">
        <BotaoVoltar tipoUsuario="admin" variant="secondary"></BotaoVoltar>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-red-600">{error}</div>
        </div>
      </div>
    );
  }

  if (!organization) {
    return (
      <div className="p-8 max-w-2xl space-y-6">
        <BotaoVoltar tipoUsuario="admin" variant="secondary"></BotaoVoltar>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Organização não encontrada</div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        salvarEdicao();
      }}
    >
      <BotaoVoltar tipoUsuario="admin" variant="secondary"></BotaoVoltar>
      <div className="p-8 max-w-2xl space-y-6">
        <h1 className="text-3xl font-bold">
          Organização {editando ? "(Editando)" : ""}
        </h1>
        <p>{dados.name}</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="font-semibold">ID:</p>
            <p className="bg-muted p-2 rounded" id="instId">
              {dados.id}
            </p>
          </div>

          <div>
            <label className="font-semibold" htmlFor="name">
              Nome da Organização:
            </label>
            {editando ? (
              <>
                <Input
                  id="name"
                  name="name"
                  value={dados.name}
                  onChange={handleChange}
                />
                {errosCampos.name && (
                  <p className="text-red-500 text-sm">{errosCampos.name}</p>
                )}
              </>
            ) : (
              <p className="bg-muted p-2 rounded">{dados.name}</p>
            )}
          </div>

          <div>
            <label className="font-semibold" htmlFor="domain">
              Domínio:
            </label>
            {editando ? (
              <>
                <Input
                  id="domain"
                  name="domain"
                  value={dados.domain}
                  onChange={handleChange}
                  placeholder="exemplo.com"
                />
                {errosCampos.domain && (
                  <p className="text-red-500 text-sm">{errosCampos.domain}</p>
                )}
              </>
            ) : (
              <p className="bg-muted p-2 rounded">{dados.domain || "Não informado"}</p>
            )}
          </div>

          <div>
            <label className="font-semibold" htmlFor="shouldAttachUsersByDomain">
              Anexar usuários por domínio:
            </label>
            {editando ? (
              <>
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="shouldAttachUsersByDomain"
                    name="shouldAttachUsersByDomain"
                    checked={dados.shouldAttachUsersByDomain}
                    onChange={handleChange}
                    className="h-4 w-4"
                  />
                  <span className="text-sm text-gray-600">
                    Usuários com email do domínio serão automaticamente adicionados
                  </span>
                </div>
                {errosCampos.shouldAttachUsersByDomain && (
                  <p className="text-red-500 text-sm">{errosCampos.shouldAttachUsersByDomain}</p>
                )}
              </>
            ) : (
              <p className="bg-muted p-2 rounded">
                {dados.shouldAttachUsersByDomain ? "Sim" : "Não"}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between">
          {!editando ? (
            <div className="space-x-3">
              <Button onClick={handleEditarClick} type="button" disabled={loading}>
                Editar
              </Button>
            </div>
          ) : (
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={cancelarEdicao}
                type="button"
                className="hover:bg-slate-500"
                disabled={loading}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                className="bg-green-600 text-white hover:bg-green-700"
                disabled={loading}
              >
                {loading ? "Salvando..." : "Salvar"}
              </Button>
            </div>
          )}
        </div>
      </div>
    </form>
  );
}
