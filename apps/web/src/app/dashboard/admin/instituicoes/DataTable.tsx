"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PlusCircle } from "lucide-react";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { MoreVerticalIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { apiService } from "@/lib/api";

interface Organization {
  id: string;
  name: string;
  slug: string;
  avatarUrl: string | null;
  role: string;
  status?: 'ACTIVE' | 'INACTIVE';
}

export default function DataTablePage() {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [idFiltro, setIdFiltro] = useState("");
  const [instituicaoFiltro, setInstituicaoFiltro] = useState("");
  const [dialogAberto, setDialogAberto] = useState(false);
  const [limitePagina, setLimitePagina] = useState(20);
  const [formData, setFormData] = useState({
    name: "",
    domain: ""
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Carregar organizações
  useEffect(() => {
    async function loadOrganizations() {
      try {
        setLoading(true);
        const response = await apiService.getOrganizations();
        setOrganizations(response.organizations);
      } catch (err) {
        console.error('Erro ao carregar organizações:', err);
        setError('Erro ao carregar organizações');
      } finally {
        setLoading(false);
      }
    }

    loadOrganizations();
  }, []);

  const apagarSelecionados = async () => {
    try {
      for (const slug of selected) {
        const org = organizations.find(o => o.slug === slug);
        if (org) {
          await apiService.deleteOrganization(org.slug);
        }
      }
      // Recarregar lista
      const response = await apiService.getOrganizations();
      setOrganizations(response.organizations);
      setSelected([]);
    } catch (err) {
      console.error('Erro ao deletar organizações:', err);
      setError('Erro ao deletar organizações selecionadas');
    }
  };

  const removerOrganizacao = async (slug: string) => {
    try {
      await apiService.deleteOrganization(slug);
      // Recarregar lista
      const response = await apiService.getOrganizations();
      setOrganizations(response.organizations);
    } catch (err) {
      console.error('Erro ao deletar organização:', err);
      setError('Erro ao deletar organização');
    }
  };

  // Preparar lista filtrada
  const listaFiltrada = organizations
    .filter((org) => {
      const idMatches = idFiltro ? org.slug.includes(idFiltro) : true;
      const nomeMatches = instituicaoFiltro
        ? org.name?.toLowerCase().includes(instituicaoFiltro.toLowerCase())
        : true;
      return idMatches && nomeMatches;
    })
    .slice(0, limitePagina);

  // Limpa seleção de IDs inválidos
  useEffect(() => {
    const existentes = organizations.map((org) => org.slug);
    setSelected((prev) => prev.filter((slug) => existentes.includes(slug)));
  }, [organizations]);

  const salvarAddInstituicao = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const dadosForm = new FormData(e.currentTarget);
    
    const dados = {
      name: (dadosForm.get("name") as string) ?? "",
      domain: (dadosForm.get("domain") as string) ?? "",
    };

    // Validação simples
    const erros: Record<string, string> = {};
    if (!dados.name.trim()) {
      erros.name = "Nome da organização é obrigatório";
    }
    
    if (Object.keys(erros).length > 0) {
      setFormErrors(erros);
      return;
    }

    try {
      setFormErrors({});
      await apiService.createOrganization(dados);
      
      // Recarregar lista
      const response = await apiService.getOrganizations();
      setOrganizations(response.organizations);
      
      // Resetar formulário
      setFormData({ name: "", domain: "" });
      setDialogAberto(false);
    } catch (err) {
      console.error('Erro ao criar organização:', err);
      setFormErrors({ general: 'Erro ao criar organização' });
    }
  };

  const resetarFormulario = () => {
    setFormErrors({});
    setFormData({ name: "", domain: "" });
  };

  const handleToggleAllSelected = (checked: boolean | string) => {
    if (checked) {
      setSelected(listaFiltrada.map((item) => item.id));
    } else {
      setSelected([]);
    }
  };

  const handleToggleSelected = (slug: string, checked: boolean | string) => {
    setSelected((prev) => {
      if (checked) {
        return [...prev, slug];
      } else {
        return prev.filter((selectedSlug) => selectedSlug !== slug);
      }
    });
  };

  if (loading) {
    return (
      <div className="p-6 max-w-4xl mx-auto space-y-4">
        <h1 className="text-4xl">Organizações</h1>
        <p>Carregando organizações...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 max-w-4xl mx-auto space-y-4">
        <h1 className="text-4xl">Organizações</h1>
        <p className="text-red-500">{error}</p>
      </div>
    );
  }

  return (
      <div className="p-6 max-w-4xl mx-auto space-y-4">
        <h1 className="text-4xl">Organizações</h1>

      {/* Filtro e Botão Adicionar */}
      <div className="flex items-center justify-between">
        <form
          className="flex items-center gap-2 mr-4"
          onSubmit={(e) => e.preventDefault()}
        >
          <Input
            placeholder="Slug da Organização"
            value={idFiltro}
            onChange={(e) => setIdFiltro(e.target.value)}
          />
          <Input
            placeholder="Nome da Organização"
            value={instituicaoFiltro}
            onChange={(e) => setInstituicaoFiltro(e.target.value)}
          />
        </form>
        {/* Caixa de dialogo de cadastro de nova organização */}
        <Dialog
          open={dialogAberto}
          onOpenChange={(aberto) => {
            setDialogAberto(aberto);
            if (!aberto) resetarFormulario();
          }}
        >
          <DialogTrigger asChild>
            <Button className="hover:bg-red-300">
              <PlusCircle className="h-3 w-3 mr-2 " />
              Adicionar Organização
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nova Organização</DialogTitle>
              <DialogDescription>
                Criar uma nova organização no sistema.
              </DialogDescription>
              {Object.values(formErrors).length > 0 && (
                <div className="mb-4 rounded font-semibold bg-red-200 py-1.5 px-1 text-sm text-red-700 space-y-0">
                  {Object.values(formErrors).map((erro, i) => (
                    <p key={i}>{erro}</p>
                  ))}
                </div>
              )}
            </DialogHeader>
            <form
              id="formInstituicao"
              onSubmit={salvarAddInstituicao}
              className="space-y-6"
            >
              <div className="grid grid-cols-4 items-center gap-3">
                <Label
                  htmlFor="name"
                  className="block w-full !text-right"
                >
                  Nome da Organização
                </Label>
                <Input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="col-span-3"
                  required
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-3">
                <Label htmlFor="domain" className="block w-full !text-right">
                  Domínio (opcional)
                </Label>
                <Input
                  id="domain"
                  name="domain"
                  value={formData.domain}
                  onChange={(e) => setFormData(prev => ({ ...prev, domain: e.target.value }))}
                  className="col-span-3"
                  placeholder="exemplo.com"
                />
              </div>
              <DialogFooter>
                <div>
                  <DialogClose asChild>
                    <Button type="button" variant="outline">
                      Cancelar
                    </Button>
                  </DialogClose>
                </div>
                <Button type="submit" className="hover:bg-red-300">
                  Salvar
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Tabela */}
      <div className="border rounded-lg p-2">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[50px] relative">
                <div className="flex items-center">
                  <Checkbox
                    checked={
                      listaFiltrada.length > 0 &&
                      selected.length === listaFiltrada.length
                    }
                    onCheckedChange={handleToggleAllSelected}
                  />
                  {selected.length > 0 && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="ml-2 size-6"
                        >
                          <MoreVerticalIcon className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start">
                        <DropdownMenuItem onClick={apagarSelecionados}>
                          Apagar Selecionados
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>
              </TableHead>
              <TableHead>Slug</TableHead>
              <TableHead>Nome</TableHead>
              <TableHead>Função</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Avatar</TableHead>
              <TableHead>Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {listaFiltrada.map((org) => (
              <TableRow key={org.id}>
                <TableCell className="w-[50px]">
                  <Checkbox
                    checked={selected.includes(org.slug)}
                    onCheckedChange={(checked) =>
                      handleToggleSelected(org.slug, checked)
                    }
                  />
                </TableCell>
                <TableCell>
                  <Button variant="ghost">
                    <Link
                      href={`/dashboard/admin/instituicoes/${org.slug}`}
                      className="hover:underline"
                    >
                      {org.slug}
                    </Link>
                  </Button>
                </TableCell>
                <TableCell>
                  <Button variant="ghost">
                    <Link
                      href={`/dashboard/admin/instituicoes/${org.slug}`}
                      className=" hover:underline"
                    >
                      {org.name}
                    </Link>
                  </Button>
                </TableCell>
                <TableCell>{org.role}</TableCell>
                <TableCell>
                  <Badge variant={org.status === 'INACTIVE' ? 'destructive' : 'default'}>
                    {org.status === 'INACTIVE' ? 'Inativa' : 'Ativa'}
                  </Badge>
                </TableCell>
                <TableCell>
                  {org.avatarUrl ? (
                    <img src={org.avatarUrl} alt="Avatar" className="w-8 h-8 rounded-full" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                      <span className="text-xs text-gray-500">N/A</span>
                    </div>
                  )}
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        className="flex size-8"
                        size="icon"
                      >
                        <MoreVerticalIcon className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent align="end">
                      <Link href={`/dashboard/admin/instituicoes/${org.slug}`}>
                        <DropdownMenuItem>Editar</DropdownMenuItem>
                      </Link>
                      <DropdownMenuItem
                        onClick={() => removerOrganizacao(org.slug)}
                      >
                        Apagar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {limitePagina < organizations.length && (
          <div className="flex justify-center mt-4">
            <Button
              onClick={() => setLimitePagina(limitePagina + 10)}
              variant="outline"
            >
              Carregar mais
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
