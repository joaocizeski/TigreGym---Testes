"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { buscarListaTreinos, excluirTreino } from "@/app/services/treinoService";
import { Treino } from "@/app/types/treino";
import { store } from "@/app/redux/store";

export default function Treinos() {
  const [treinos, setTreinos] = useState<Treino[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const carregarDados = async () => {
    const tokenDaConsulta = store.getState().auth.token;
    try {
      setErro("");
      const dados = await buscarListaTreinos();
      // Evita exibir dados antigos se a conta mudar antes de a API responder.
      if (store.getState().auth.token === tokenDaConsulta &&
          store.getState().auth.usuario) setTreinos(dados);
    } catch {
      setErro("Nao foi possivel carregar os treinos.");
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => { void carregarDados(); }, []);

  const excluir = async (treino: Treino) => {
    if (!window.confirm("Excluir o treino " + treino.nome + "? Ele ficara no historico, mas nao aparecera mais nos treinos dos alunos.")) return;
    try {
      await excluirTreino(treino.id);
      await carregarDados();
    } catch {
      alert("Erro ao excluir treino.");
    }
  };

  const ativos = treinos.filter(t => t.status === "ATIVO");
  const alunos = new Set(ativos.flatMap(t => t.alunosIds));
  const quantidadeExercicios = (t: Treino) => t.divisoes.reduce((n, d) => n + d.exercicios.length, 0);

  return (
    <div className="min-h-screen bg-[#070707] px-6 py-10 text-white md:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="mb-3 text-sm font-bold tracking-[3px] text-[#F5C518]">TIGREGYM</p>
            <h1 className="text-4xl font-black md:text-5xl">Treinos</h1>
            <p className="mt-3 text-zinc-400">Monte fichas ABC, ABCD ou do seu jeito e atribua aos alunos da academia.</p>
          </div>
          <Link href="/treino/novo" className="rounded-lg bg-[#F5C518] px-6 py-3 font-bold text-black transition hover:bg-yellow-300">+ Novo treino</Link>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          {[
            ["Treinos ativos", ativos.length],
            ["Alunos com treino", alunos.size],
            ["Exercicios nas fichas", ativos.reduce((s, t) => s + quantidadeExercicios(t), 0)]
          ].map(([titulo, valor]) => (
            <div key={titulo} className="rounded-xl border border-zinc-800 bg-zinc-950 p-5">
              <p className="text-sm text-zinc-500">{titulo}</p>
              <p className="mt-2 text-3xl font-black">{valor}</p>
            </div>
          ))}
        </div>

        {erro && <p className="mb-5 rounded-lg border border-red-900 bg-red-950/20 p-4 text-red-300">{erro}</p>}
        {carregando ? <p className="text-zinc-400">Carregando treinos...</p> : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {treinos.map(t => (
              <article key={t.id} className={t.status === "EXCLUIDO"
                ? "rounded-2xl border border-red-900/40 bg-red-950/20 p-6 opacity-60"
                : "rounded-2xl border border-zinc-800 bg-zinc-950 p-6 transition hover:border-yellow-400/60"}>
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-lg bg-yellow-400/10 px-3 py-2 text-xs font-bold text-[#F5C518]">FICHA DE TREINO</span>
                  <span className={t.status === "ATIVO" ? "text-xs font-bold text-green-400" : "text-xs font-bold text-red-400"}>{t.status}</span>
                </div>
                <h2 className="mt-5 text-2xl font-black">{t.nome}</h2>
                <p className="mt-1 text-sm text-zinc-400">{t.objetivo || "Treino personalizado"}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {t.divisoes.map(d => <span key={d.id} className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-sm">{d.nome}</span>)}
                </div>
                <div className="mt-5 flex justify-between border-t border-zinc-800 pt-4 text-sm text-zinc-400">
                  <span>{quantidadeExercicios(t)} exercicios</span>
                  <span>{t.alunosIds.length} aluno(s)</span>
                </div>
                <div className="mt-5 flex gap-5 text-sm font-bold">
                  {t.status === "ATIVO" ? (
                    <>
                      <Link href={"/treino/" + t.id + "/editar"} className="text-yellow-400 hover:text-yellow-300">Editar / atribuir</Link>
                      <button type="button" onClick={() => excluir(t)} className="text-red-400 hover:text-red-300">Excluir</button>
                    </>
                  ) : <span className="text-red-400">Registro excluido</span>}
                </div>
              </article>
            ))}
            {treinos.length === 0 && !erro && <div className="col-span-full rounded-2xl border border-dashed border-zinc-800 py-16 text-center text-zinc-500">Nenhum treino cadastrado. Crie a primeira ficha para sua academia.</div>}
          </div>
        )}
      </div>
    </div>
  );
}
