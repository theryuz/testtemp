"use client";
import LayoutContainer from "@/components/LayoutContainer";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableRow,
  TableHeader,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { DropdownMenu } from "@radix-ui/react-dropdown-menu";
import { MoreVerticalIcon, PlusCircle } from "lucide-react";
import { useParams, useSearchParams } from "next/navigation";
import { useState, useEffect } from "react";
import Link from "next/link";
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
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { alunoSchema } from "@/schemas/instituicaoSchema";
import BotaoVoltar from "@/components/botãoVoltar";
import { apiService } from "@/lib/api";
import { toast } from "sonner";

interface Organization {
  id: string;
  name: string;
  slug: string;
  avatarUrl: string | null;
  role: string;
}

interface TeamMember {
  id: string;
  memberId: string;
  teamId: string;
  joinedAt: string;
  member: {
    id: string;
    beltColor: string | null;
    user: {
      id: string;
      name: string | null;
      email: string;
      avatarUrl: string | null;
    };
  };
}

interface Team {
  id: string;
  name: string;
  description: string | null;
  slug: string;
  avatarUrl: string | null;
  organizationId: string;
  createdAt: string;
  updatedAt: string;
  members: TeamMember[];
}

export default function TodosAlunosPorInstituicao() {
  const { id } = useParams();
  const searchParams = useSearchParams();
  
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [teamsMap, setTeamsMap] = useState<Record<string, Team[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [idFiltro, setIdFiltro] = useState("");
  const [nomeFitro, setNomeFiltro] = useState("");
  const [dialogAberto, setDialogAberto] = useState(false);
  const [errosCampos, setErrosCampos] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<string[]>([]);
  
  const organization = organizations.find((org) => org.id === id || org.slug === id);
  const teams = organization ? teamsMap[organization.id] || [] : [];
  const listaAlunos = teams.flatMap(team => 
    team.members.map(member => ({
      id: member.member.user.id,
      nome: member.member.user.name,
      email: member.member.user.email,
      beltColor: member.member.beltColor
    }))
  );

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const orgsData = await apiService.getOrganizations();
        setOrganizations(orgsData.organizations);
        
        const teamsData: Record<string, Team[]> = {};
        for (const org of orgsData.organizations) {
          try {
            const orgTeams = await apiService.getTeams(org.slug);
            const teamsWithMembers = await Promise.all(
              orgTeams.teams.map(async (team) => {
                try {
                  const teamDetails = await apiService.getTeam(org.slug, team.id);
                  return {
                    ...teamDetails.team,
                    avatarUrl: null // A API não retorna avatarUrl para teams
                  };
                } catch (error) {
                  console.error(`Erro ao carregar membros da turma ${team.id}:`, error);
                  return { ...team, members: [], avatarUrl: null };
                }
              })
            );
            teamsData[org.id] = teamsWithMembers;
          } catch (error) {
            console.error(`Erro ao carregar turmas da organização ${org.slug}:`, error);
            teamsData[org.id] = [];
          }
        }
        setTeamsMap(teamsData);
      } catch (error) {
        console.error('Erro ao carregar dados:', error);
        setError('Erro ao carregar dados. Tente novamente.');
        toast.error('Erro ao carregar dados');
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
  }, []);

  const alunosFiltrados = listaAlunos.filter((aluno) => {
    const matchesId = idFiltro === "" || aluno.id.includes(idFiltro) || aluno.email.includes(idFiltro);
    const matchesNome =
      nomeFitro === "" ||
      aluno.nome?.toLowerCase().includes(nomeFitro.toLowerCase());
    return matchesId && matchesNome;
  });

  const salvarAddAluno = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const dadosForm = new FormData(e.currentTarget);

    const dados = {
      id: Math.random().toString(36).substring(2, 10),
      nome: (dadosForm.get("nomeCompleto") as string) ?? "",
      turmaId: Math.random().toString(36).substring(2, 10),
      instituicaoId: id as string,
    };

    const resultado = alunoSchema.safeParse(dados);
    if (!resultado.success) {
      const erros: Record<string, string> = {};
      resultado.error.issues.forEach((err) => {
        const campo = err.path[0];
        erros[campo] = err.message;
      });
      setErrosCampos(erros);
      return;
    }

    try {
      // Note: A API atual não tem endpoint específico para adicionar alunos diretamente
      // Esta funcionalidade precisaria ser implementada na API
      toast.error('Funcionalidade de adição de alunos não disponível na API atual');
      setErrosCampos({});
      e.currentTarget.reset();
      setDialogAberto(false);
    } catch (error) {
      console.error('Erro ao adicionar aluno:', error);
      toast.error('Erro ao adicionar aluno');
    }
  };

  const handleToggleAllSelected = (checked: boolean | string) => {
    if (checked) {
      setSelected(alunosFiltrados.map((aluno) => aluno.id));
    } else {
      setSelected([]);
    }
  };

  const handleToggleSelected = (id: string, checked: boolean | string) => {
    setSelected((prev) => {
      if (checked) {
        return [...prev, id];
      } else {
        return prev.filter((selectedId) => selectedId !== id);
      }
    });
  };

  const apagarSelecionados = async () => {
    try {
      // Note: A API atual não tem endpoint específico para remover membros
      // Esta funcionalidade precisaria ser implementada na API
      toast.error('Funcionalidade de remoção em lote não disponível na API atual');
      setSelected([]);
    } catch (error) {
      console.error('Erro ao remover alunos:', error);
      toast.error('Erro ao remover alunos');
    }
  };

  const removerAluno = async (orgId: string, alunoId: string) => {
    try {
      // Note: A API atual não tem endpoint específico para remover membros
      // Esta funcionalidade precisaria ser implementada na API
      toast.error('Funcionalidade de remoção não disponível na API atual');
    } catch (error) {
      console.error('Erro ao remover aluno:', error);
      toast.error('Erro ao remover aluno');
    }
  };

  const resetarFormulario = () => {
    setErrosCampos({});
    const form = document.getElementById(
      "formInstituicao"
    ) as HTMLFormElement | null;
    if (form) form.reset();
  };

  if (loading) {
    return (
      <LayoutContainer>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Carregando alunos...</div>
        </div>
      </LayoutContainer>
    );
  }

  if (error) {
    return (
      <LayoutContainer>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-red-600">{error}</div>
        </div>
      </LayoutContainer>
    );
  }

  if (!organization) {
    return (
      <LayoutContainer>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Organização não encontrada</div>
        </div>
      </LayoutContainer>
    );
  }

  return (
    <LayoutContainer>
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold tracking-tight">
            Alunos da Organização: {organization.name}
          </h1>
          <BotaoVoltar tipoUsuario="admin" />
        </div>
        <div className="flex items-center justify-between gap-2">
          <form
            className="flex items-center gap-2"
            onSubmit={(e) => e.preventDefault()}
          >
            <Input
              placeholder="ID ou Email"
              value={idFiltro}
              onChange={(e) => setIdFiltro(e.target.value)}
            />
            <Input
              placeholder="Nome do Aluno(a)"
              value={nomeFitro}
              onChange={(e) => setNomeFiltro(e.target.value)}
            />
          </form>
          <Dialog
            open={dialogAberto}
            onOpenChange={(aberto) => {
              setDialogAberto(aberto);
              if (!aberto) resetarFormulario();
            }}
          >
            <DialogTrigger asChild>
              <Button>
                <PlusCircle className="h-3 w-3 mr-2" />
                Adicionar Aluno(a)
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Novo Aluno(a)</DialogTitle>
                <DialogDescription>Criar novo cadastro.</DialogDescription>
                {Object.values(errosCampos).length > 0 && (
                  <div className="mb-4 rounded font-semibold bg-red-200 py-1.5 px-1 text-sm text-red-700 space-y-0">
                    {Object.values(errosCampos).map((erro, i) => (
                      <p key={i}>{erro}</p>
                    ))}
                  </div>
                )}
              </DialogHeader>
              <form
                id="formInstituicao"
                onSubmit={salvarAddAluno}
                className="space-y-6"
              >
                <div className="grid grid-cols-4 items-center gap-3">
                  <Label
                    htmlFor="nomeCompleto"
                    className="block w-full !text-right"
                  >
                    Nome Completo:
                  </Label>

                  <Input
                    id="nomeCompleto"
                    name="nomeCompleto"
                    defaultValue=""
                    className="col-span-3"
                  />
                </div>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button type="button" variant="outline">
                      Cancelar
                    </Button>
                  </DialogClose>
                  <Button type="submit">Salvar</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="border rounded-lg p-2 ">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>
                  <div className="flex items-center">
                    <Checkbox
                      checked={
                        alunosFiltrados.length > 0 &&
                        alunosFiltrados.every((aluno) =>
                          selected.includes(aluno.id)
                        )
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
                <TableHead>ID</TableHead>
                <TableHead>Nome</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Faixa</TableHead>
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {alunosFiltrados.map((aluno) => (
                <TableRow key={aluno.id}>
                  <TableCell className="w-[50px]">
                    <Checkbox
                      checked={selected.includes(aluno.id)}
                      onCheckedChange={(checked) =>
                        handleToggleSelected(aluno.id, checked)
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost">
                      <Link href={`/dashboard/admin/alunos/${aluno.id}`}>
                        {aluno.id.substring(0, 8)}...
                      </Link>
                    </Button>
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost">
                      <Link href={`/dashboard/admin/alunos/${aluno.id}`}>
                        {aluno.nome}
                      </Link>
                    </Button>
                  </TableCell>
                  <TableCell>
                    {aluno.email}
                  </TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      aluno.beltColor === 'WHITE' ? 'bg-gray-100 text-gray-800' :
                      aluno.beltColor === 'YELLOW' ? 'bg-yellow-100 text-yellow-800' :
                      aluno.beltColor === 'ORANGE' ? 'bg-orange-100 text-orange-800' :
                      aluno.beltColor === 'GREEN' ? 'bg-green-100 text-green-800' :
                      aluno.beltColor === 'BLUE' ? 'bg-blue-100 text-blue-800' :
                      aluno.beltColor === 'PURPLE' ? 'bg-purple-100 text-purple-800' :
                      aluno.beltColor === 'BROWN' ? 'bg-amber-100 text-amber-800' :
                      aluno.beltColor === 'BLACK' ? 'bg-gray-800 text-white' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {aluno.beltColor?.toLowerCase().replace('_', ' ') || 'Sem faixa'}
                    </span>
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
                        <DropdownMenuItem asChild>
                          <Link href={`/dashboard/admin/alunos/${aluno.id}`}>
                            Editar
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => removerAluno(organization.id, aluno.id)}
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
        </div>
      </div>
    </LayoutContainer>
  );
}
