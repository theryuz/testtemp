"use client";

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
import { Button } from "@/components/ui/button";
import { MoreVerticalIcon } from "lucide-react";

interface Instituicao {
  id: string;
  empresa: string;
  status: string;
  responsavel: string;
  cnpj: string;
  dominio: string;
}

interface Props {
  listaFiltrada: Instituicao[];
  selected: string[]; // Mudando para IDs em vez de índices
  setSelected: React.Dispatch<React.SetStateAction<string[]>>;
  onRequestDelete: (id: string) => void;
}

export function TabelaInstituicoes({
  listaFiltrada,
  selected,
  setSelected,
  onRequestDelete,
}: Props) {
  // Verificar se todos estão selecionados
  const todosEstaoSelecionados =
    listaFiltrada.length > 0 && selected.length === listaFiltrada.length;

  // Alternativa ao selecionar todos
  const alternarTodos = (valor: boolean | string) => {
    if (valor) {
      setSelected(listaFiltrada.map((item) => item.id));
    } else {
      setSelected([]);
    }
  };

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-[50px]">
            <Checkbox
              checked={todosEstaoSelecionados}
              onCheckedChange={alternarTodos}
            />
          </TableHead>
          <TableHead>ID</TableHead>
          <TableHead>Instituição</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Responsável</TableHead>
          <TableHead>Ações</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {listaFiltrada.map((inst) => (
          <TableRow key={inst.id}>
            <TableCell className="w-[50px]">
              <Checkbox
                checked={selected.includes(inst.id)}
                onCheckedChange={(valor) =>
                  setSelected((prev) =>
                    valor
                      ? [...prev, inst.id]
                      : prev.filter((id) => id !== inst.id)
                  )
                }
              />
            </TableCell>
            <TableCell>{inst.id}</TableCell>
            <TableCell>{inst.empresa}</TableCell>
            <TableCell>{inst.status}</TableCell>
            <TableCell>{inst.responsavel}</TableCell>
            <TableCell>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex size-8" size="icon">
                    <MoreVerticalIcon className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>Editar</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onRequestDelete(inst.id)}>
                    Apagar
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
