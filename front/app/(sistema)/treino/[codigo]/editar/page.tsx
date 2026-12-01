"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import TreinoForm from "../../components/TreinoForm";
import { buscarTreinoPorId } from "@/app/services/treinoService";
import { Treino } from "@/app/types/treino";

export default function EditarTreino() {
  const parametros = useParams();
  const codigo = Number(parametros.codigo);
  const [treino, setTreino] = useState<Treino | null>(null);
  const [erro, setErro] = useState("");

  useEffect(() => {
    if (!Number.isInteger(codigo) || codigo <= 0) { setErro("Treino invalido."); return; }
    buscarTreinoPorId(codigo).then(setTreino)
      .catch(() => setErro("Treino nao encontrado ou sem permissao de acesso."));
  }, [codigo]);

  return (
    <div className="min-h-screen bg-[#070707] px-6 py-10 text-white md:px-10">
      <div className="mx-auto max-w-6xl">
        <Link href="/treino" className="text-sm text-zinc-400 hover:text-yellow-400">← Voltar para treinos</Link>
        <div className="my-8">
          <p className="mb-2 text-sm font-bold tracking-[3px] text-[#F5C518]">TIGREGYM</p>
          <h1 className="text-4xl font-black">Editar treino</h1>
          <p className="mt-3 text-zinc-400">Atualize as divisoes, exercicios ou alunos vinculados.</p>
        </div>
        {erro ? <p className="text-red-400">{erro}</p> : treino ? <TreinoForm treinoExistente={treino} /> : <p className="text-zinc-400">Carregando ficha...</p>}
      </div>
    </div>
  );
}
