"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Aluno } from "@/app/types/aluno";
import { Treino } from "@/app/types/treino";
import { store } from "@/app/redux/store";
import { consultaAlunoPorId } from "@/app/services/alunoService";
import { buscarTreinosDoAluno } from "@/app/services/treinoService";

export default function TreinosDoAluno() {
  const params = useParams();
  const id = Number(params.codigo);
  const [aluno, setAluno] = useState<Aluno | null>(null);
  const [treinos, setTreinos] = useState<Treino[]>([]);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    if (!Number.isInteger(id) || id <= 0) {
      setErro("Aluno invalido.");
      setCarregando(false);
      return;
    }
    const tokenDaConsulta = store.getState().auth.token;
    Promise.all([consultaAlunoPorId(id), buscarTreinosDoAluno(id)])
      .then(([a, lista]) => {
        // A consulta de uma academia anterior nao atualiza a tela da nova sessao.
        if (store.getState().auth.token !== tokenDaConsulta ||
            !store.getState().auth.usuario) return;
        setAluno(a);
        setTreinos(lista);
      })
      .catch(() => setErro("Nao foi possivel consultar os treinos deste aluno."))
      .finally(() => setCarregando(false));
  }, [id]);

  return (
    <div className="min-h-screen bg-[#070707] px-6 py-10 text-white md:px-10">
      <div className="mx-auto max-w-5xl">
        <Link href="/aluno" className="text-sm text-zinc-400 hover:text-yellow-400">← Voltar para alunos</Link>
        <div className="my-9">
          <p className="mb-2 text-sm font-bold tracking-[3px] text-yellow-400">TIGREGYM</p>
          <h1 className="text-4xl font-black">Treinos do aluno</h1>
          <p className="mt-3 text-zinc-400">{aluno?.nome ?? "Consultando aluno..."}</p>
        </div>
        {erro && <p className="mb-5 rounded-xl border border-red-900 bg-red-950/30 p-4 text-red-300">{erro}</p>}
        {carregando ? <p className="text-zinc-400">Carregando...</p> : treinos.length === 0 && !erro ? (
          <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-8">
            <p className="text-zinc-400">Nenhum treino atribuido a este aluno.</p>
            <Link href="/treino" className="mt-4 inline-block font-bold text-yellow-400">Ir para cadastro de treinos</Link>
          </div>
        ) : (
          <div className="space-y-6">
            {treinos.map(t => (
              <article key={t.id} className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-2xl font-black">{t.nome}</h2>
                    <p className="mt-1 text-sm text-zinc-400">{t.objetivo}</p>
                  </div>
                  <Link href={"/treino/" + t.id + "/editar"} className="text-sm font-bold text-yellow-400">Editar ficha</Link>
                </div>
                <div className="space-y-5">
                  {t.divisoes.map(d => (
                    <section key={d.id} className="rounded-xl border border-zinc-800 bg-[#111111] p-4">
                      <h3 className="mb-4 text-lg font-bold text-yellow-400">Treino {d.nome}</h3>
                      <div className="space-y-3">
                        {d.exercicios.map(e => (
                          <div key={e.id} className="rounded-lg border border-zinc-800 bg-zinc-950 p-4">
                            <p className="font-bold">{e.nomeExercicio}</p>
                            <p className="mt-1 text-xs text-zinc-500">{e.grupoMuscular}</p>
                            <div className="mt-3 flex flex-wrap gap-4 text-sm text-zinc-300">
                              <span>{e.series} serie(s)</span>
                              <span>{e.repeticoes} {e.tipoExecucao === "SEGUNDOS" ? "segundos" : e.tipoExecucao === "MINUTOS" ? "minutos" : e.tipoExecucao === "LIVRE" ? "" : "repeticoes"}</span>
                              <span>{e.descansoSegundos}s de descanso</span>
                              {e.carga && <span>Carga: {e.carga}</span>}
                            </div>
                            {e.observacao && <p className="mt-3 text-sm text-zinc-400">{e.observacao}</p>}
                          </div>
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
