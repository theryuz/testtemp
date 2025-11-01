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
import { useParams } from "next/navigation";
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
import BotaoVoltar from "@/components/botãoVoltar";
import { apiService } from "@/lib/api";
import { toast } from "sonner";

interface Member {
  id: string;
  role: string;
  userId: string;
  name: string | null;
  email: string;
  avatarUrl: string | null;
  beltColor: string | null;
}

interface Organization {
  id: string;
  name: string;
  slug: string;
  avatarUrl: string | null;
  role: string;
}

export default function TodosProfessoresPorInstituicao() {
  const { id } = useParams();
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [idFiltro, setIdFiltro] = useState("");
  const [nomeFitro, setNomeFiltro] = useState("");
  const [dialogAberto, setDialogAberto] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "MEMBER" as "MEMBER" | "ADMIN"
  });

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Carregar organizações para encontrar a atual
      const orgsResponse = await apiService.getOrganizations();
      const currentOrg = orgsResponse.organizations.find(org => org.slug === id);
      
      if (!currentOrg) {
        setError('Organização não encontrada');
        return;
      }
      
      setOrganization(currentOrg);
      
      // Carregar membros da organização
      const membersResponse = await apiService.getMembers(id as string);
      setMembers(membersResponse.members);
    } catch (err) {
      console.error('Erro ao carregar dados:', err);
      setError('Erro ao carregar dados. Tente novamente.');
      toast.error('Erro ao carregar dados');
    } finally {
      setLoading(false);
    }
  };

  const membersFiltered = members.filter((member) => {
    const idMatches = idFiltro
      ? member.id.toLowerCase().includes(idFiltro.toLowerCase())
      : true;

    const nomeMatches = nomeFitro
      ? member.name?.toLowerCase().includes(nomeFitro.toLowerCase()) ||
        member.email.toLowerCase().includes(nomeFitro.toLowerCase())
      : true;

    return idMatches && nomeMatches;
  });

  const handleCreateInvite = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    // Validação simples
    const errors: Record<string, string> = {};
    if (!formData.email) errors.email = 'Email é obrigatório';
    if (!formData.email.includes('@')) errors.email = 'Email inválido';
    
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    try {
      await apiService.createInvite(id as string, {
        email: formData.email,
        role: formData.role
      });
      
      toast.success('Convite enviado com sucesso!');
      setFormData({ name: "", email: "", role: "MEMBER" });
      setFormErrors({});
      setDialogAberto(false);
      loadData(); // Recarregar dados
    } catch (err) {
      console.error('Erro ao criar convite:', err);
      toast.error('Erro ao enviar convite');
    }
  };

  const handleToggleAllSelected = (checked: boolean | string) => {
    if (checked) {
      setSelected(membersFiltered.map((member) => member.id));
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
      for (const memberId of selected) {
        await apiService.removeMember(id as string, memberId);
      }
      toast.success('Membros removidos com sucesso!');
      setSelected([]);
      loadData(); // Recarregar dados
    } catch (err) {
      console.error('Erro ao remover membros:', err);
      toast.error('Erro ao remover membros');
    }
  };

  const resetarFormulario = () => {
    setFormErrors({});
    setFormData({ name: "", email: "", role: "MEMBER" });
  };

  const handleRemoveMember = async (memberId: string) => {
    try {
      await apiService.removeMember(id as string, memberId);
      toast.success('Membro removido com sucesso!');
      loadData(); // Recarregar dados
    } catch (err) {
      console.error('Erro ao remover membro:', err);
      toast.error('Erro ao remover membro');
    }
  };

  if (loading) {
    return (
      <LayoutContainer>
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <BotaoVoltar tipoUsuario="admin" />
            <p className="text-muted-foreground">Carregando...</p>
          </div>
        </div>
      </LayoutContainer>
    );
  }

  if (error) {
    return (
      <LayoutContainer>
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <BotaoVoltar tipoUsuario="admin" />
            <div className="text-center">
              <p className="text-red-600 mb-4">{error}</p>
              <Button onClick={loadData}>Tentar novamente</Button>
            </div>
          </div>
        </div>
      </LayoutContainer>
    );
  }

  return (
    <LayoutContainer>
      <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <BotaoVoltar tipoUsuario="admin" />
            <h1 className="text-2xl font-bold tracking-tight">
              Membros da Organização: {organization?.name}
            </h1>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Input
                placeholder="Filtrar por ID"
                value={idFiltro}
                onChange={(e) => setIdFiltro(e.target.value)}
                className="max-w-sm"
              />
              <Input
                placeholder="Filtrar por nome ou email"
                value={nomeFitro}
                onChange={(e) => setNomeFiltro(e.target.value)}
                className="max-w-sm"
              />
            </div>

            <Dialog open={dialogAberto} onOpenChange={setDialogAberto}>
              <DialogTrigger asChild>
                <Button onClick={resetarFormulario}>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Convidar Membro
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Convidar Membro</DialogTitle>
                  <DialogDescription>
                    Envie um convite para um novo membro da organização.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleCreateInvite}>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="email" className="text-right">
                        E-mail
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        className="col-span-3"
                        placeholder="email@exemplo.com"
                      />
                      {formErrors.email && (
                        <p className="text-red-500 text-sm col-span-4">
                          {formErrors.email}
                        </p>
                      )}
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="role" className="text-right">
                        Função
                      </Label>
                      <select
                        id="role"
                        value={formData.role}
                        onChange={(e) => setFormData({...formData, role: e.target.value as "MEMBER" | "ADMIN"})}
                        className="col-span-3 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                      >
                        <option value="MEMBER">Membro</option>
                        <option value="ADMIN">Administrador</option>
                      </select>
                    </div>
                  </div>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button type="button" variant="outline">
                        Cancelar
                      </Button>
                    </DialogClose>
                    <Button type="submit">Enviar Convite</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px]">
                    <Checkbox
                      checked={
                        selected.length === membersFiltered.length &&
                        membersFiltered.length > 0
                      }
                      onCheckedChange={handleToggleAllSelected}
                    />
                  </TableHead>
                  <TableHead>ID</TableHead>
                  <TableHead>Nome</TableHead>
                  <TableHead>E-mail</TableHead>
                  <TableHead>Função</TableHead>
                  <TableHead>Faixa</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {membersFiltered.map((member) => (
                  <TableRow key={member.id}>
                    <TableCell>
                      <Checkbox
                        checked={selected.includes(member.id)}
                        onCheckedChange={(checked) =>
                          handleToggleSelected(member.id, checked)
                        }
                      />
                    </TableCell>
                    <TableCell className="font-medium">
                      {member.id}
                    </TableCell>
                    <TableCell>{member.name || 'Sem nome'}</TableCell>
                    <TableCell>{member.email}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        member.role === 'ADMIN' 
                          ? 'bg-blue-100 text-blue-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {member.role === 'ADMIN' ? 'Administrador' : 'Membro'}
                      </span>
                    </TableCell>
                    <TableCell>
                      {member.beltColor ? (
                        <div className="flex items-center gap-2">
                          <div 
                            className="w-4 h-4 rounded-full border"
                            style={{ backgroundColor: member.beltColor }}
                          />
                          <span className="capitalize">{member.beltColor}</span>
                        </div>
                      ) : (
                        <span className="text-gray-500">Sem faixa</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreVerticalIcon className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link
                              href={`/dashboard/admin/membros/editar/${member.id}`}
                            >
                              Editar
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleRemoveMember(member.id)}
                            className="text-red-600"
                          >
                            Remover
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

// Função utilitária movida para dentro do componente se necessário
function formatarCPF(valor: string) {
  valor = valor.replace(/\D/g, ""); // Remove tudo que não for número
  valor = valor.slice(0, 11); // Limita a 11 dígitos

  valor = valor.replace(/^(\d{3})(\d)/, "$1.$2");
  valor = valor.replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3");
  valor = valor.replace(/\.(\d{3})\.(\d{3})(\d)/, ".$1.$2-$3");

  return valor;
}
