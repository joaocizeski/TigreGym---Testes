"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Aluno } from "@/app/types/aluno";
import { DivisaoTreino, ExercicioCatalogo, ItemTreino, Treino, TreinoRequest } from "@/app/types/treino";
import { buscarListaAlunos } from "@/app/services/alunoService";
import {
  atualizarTreino, buscarExercicios, cadastrarExercicio, salvarTreino
} from "@/app/services/treinoService";

const campo = "w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-sm text-white outline-none focus:border-yellow-400";
const botaoSecundario = "rounded-lg border border-zinc-700 px-3 py-2 text-sm font-semibold text-zinc-300 transition hover:border-yellow-400 hover:text-yellow-400";
const gruposMusculares = ["Peito", "Costas", "Pernas", "Gluteos", "Ombros", "Biceps", "Triceps", "Abdomen", "Panturrilhas", "Cardio", "Outros"];
const opcoesRepeticoes = ["6", "8", "10", "12", "15", "20", "8-12", "10-12", "12-15", "Ate a falha"];
const descansos = [0, 30, 45, 60, 90, 120, 180];

function novoItem(): ItemTreino {
  return {
    exercicioId: 0, series: 3, tipoExecucao: "REPETICOES",
    repeticoes: "12", descansoSegundos: 60, carga: "", observacao: ""
  };
}

function novasDivisoes(quantidade: number): DivisaoTreino[] {
  return Array.from({ length: quantidade }, (_, indice) => ({
    nome: String.fromCharCode(65 + indice),
    exercicios: [novoItem()]
  }));
}

function opcoesPara(tipo: ItemTreino["tipoExecucao"]): string[] {
  if (tipo === "SEGUNDOS") return ["20", "30", "45", "60", "90"];
  if (tipo === "MINUTOS") return ["1", "2", "3", "5", "10", "20"];
  if (tipo === "LIVRE") return ["Livre"];
  return opcoesRepeticoes;
}

export default function TreinoForm({ treinoExistente }: { treinoExistente?: Treino }) {
  const router = useRouter();
  const [nome, setNome] = useState(treinoExistente?.nome ?? "");
  const [objetivo, setObjetivo] = useState(treinoExistente?.objetivo ?? "Hipertrofia");
  const [divisoes, setDivisoes] = useState<DivisaoTreino[]>(() =>
    treinoExistente ? treinoExistente.divisoes.map(d => ({
      nome: d.nome,
      exercicios: d.exercicios.map(e => ({
        exercicioId: e.exercicioId, series: e.series, tipoExecucao: e.tipoExecucao,
        repeticoes: e.repeticoes, descansoSegundos: e.descansoSegundos,
        carga: e.carga ?? "", observacao: e.observacao ?? ""
      }))
    })) : novasDivisoes(1)
  );
  const [alunosIds, setAlunosIds] = useState<number[]>(treinoExistente?.alunosIds ?? []);
  const [catalogo, setCatalogo] = useState<ExercicioCatalogo[]>([]);
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [buscaExercicio, setBuscaExercicio] = useState("");
  const [buscaAluno, setBuscaAluno] = useState("");
  const [criandoExercicio, setCriandoExercicio] = useState<number | null>(null);
  const [nomeExercicio, setNomeExercicio] = useState("");
  const [grupoExercicio, setGrupoExercicio] = useState("Peito");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    Promise.all([buscarExercicios(), buscarListaAlunos()])
      .then(([exercicios, lista]) => {
        setCatalogo(exercicios);
        setAlunos(lista.filter(a => a.status === "ATIVO" && a.id !== null));
      })
      .catch(() => setErro("Erro ao carregar exercicios ou alunos. Confira a API."))
      .finally(() => setCarregando(false));
  }, []);

  // Os exercicios podem ser procurados por nome ou grupo muscular.
  const catalogoFiltrado = useMemo(() => {
    const termo = buscaExercicio.trim().toLowerCase();
    return catalogo.filter(e => e.nome.toLowerCase().includes(termo) ||
      e.grupoMuscular.toLowerCase().includes(termo));
  }, [catalogo, buscaExercicio]);

  const alterarDivisao = (indice: number, atualizar: (d: DivisaoTreino) => DivisaoTreino) => {
    setDivisoes(anteriores => anteriores.map((d, i) => i === indice ? atualizar(d) : d));
  };

  const alterarItem = (di: number, ei: number, dados: Partial<ItemTreino>) => {
    alterarDivisao(di, d => ({
      ...d,
      exercicios: d.exercicios.map((e, i) => i === ei ? { ...e, ...dados } : e)
    }));
  };

  const moverItem = (di: number, ei: number, direcao: number) => {
    alterarDivisao(di, d => {
      const itens = [...d.exercicios];
      const destino = ei + direcao;
      if (destino < 0 || destino >= itens.length) return d;
      [itens[ei], itens[destino]] = [itens[destino], itens[ei]];
      return { ...d, exercicios: itens };
    });
  };

  const selecionarModelo = (quantidade: number) => {
    if (divisoes.some(d => d.exercicios.some(e => e.exercicioId !== 0)) &&
        !window.confirm("Trocar a divisao apagara os exercicios preenchidos. Continuar?")) return;
    setDivisoes(novasDivisoes(quantidade));
  };

  const adicionarExercicio = async () => {
    if (criandoExercicio === null || !nomeExercicio.trim()) return;
    try {
      setErro("");
      const criado = await cadastrarExercicio(nomeExercicio.trim(), grupoExercicio);
      setCatalogo(lista => [...lista, criado].sort((a, b) => a.nome.localeCompare(b.nome)));
      alterarDivisao(criandoExercicio, d => ({
        ...d,
        exercicios: d.exercicios.some(e => e.exercicioId === 0)
          ? d.exercicios.map(e => e.exercicioId === 0 ? { ...e, exercicioId: criado.id } : e)
          : [...d.exercicios, { ...novoItem(), exercicioId: criado.id }]
      }));
      setNomeExercicio("");
      setCriandoExercicio(null);
      setBuscaExercicio("");
    } catch (e) {
      const resposta = (e as { response?: { data?: unknown } }).response?.data;
      setErro(typeof resposta === "string" ? resposta : "Nao foi possivel cadastrar o exercicio.");
    }
  };

  const salvar = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (divisoes.some(d => !d.nome.trim() || d.exercicios.length === 0 ||
        d.exercicios.some(e => !e.exercicioId || e.series < 1 || !e.repeticoes.trim()))) {
      setErro("Preencha o nome de cada divisao e selecione todos os exercicios.");
      return;
    }
    const pedido: TreinoRequest = {
      nome: nome.trim(), objetivo, divisoes, alunosIds
    };
    try {
      setErro("");
      setSalvando(true);
      if (treinoExistente) {
        await atualizarTreino(treinoExistente.id, pedido);
      } else {
        await salvarTreino(pedido);
      }
      router.push("/treino");
    } catch (e) {
      const resposta = (e as { response?: { data?: unknown } }).response?.data;
      setErro(typeof resposta === "string" ? resposta : "Erro ao salvar treino. Confira os campos.");
    } finally {
      setSalvando(false);
    }
  };

  return (
    <form onSubmit={salvar} className="space-y-7">
      {erro && <div role="alert" className="rounded-xl border border-red-800 bg-red-950/30 p-4 text-sm text-red-300">{erro}</div>}

      <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 md:p-8">
        <div className="mb-6 flex items-center gap-3">
          <span className="rounded-lg bg-yellow-400 px-3 py-2 text-sm font-black text-black">01</span>
          <div>
            <h2 className="text-xl font-bold">Informacoes do treino</h2>
            <p className="text-sm text-zinc-500">Escolha um nome e o objetivo desta ficha.</p>
          </div>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <label className="block space-y-2 text-sm font-semibold text-zinc-300">
            <span>Nome do treino</span>
            <input className={campo} maxLength={120} required value={nome}
              onChange={e => setNome(e.target.value)} placeholder="Ex.: Treino de hipertrofia" />
          </label>
          <label className="block space-y-2 text-sm font-semibold text-zinc-300">
            <span>Objetivo</span>
            <select className={campo} value={objetivo} onChange={e => setObjetivo(e.target.value)}>
              {["Hipertrofia", "Emagrecimento", "Forca", "Resistencia", "Condicionamento", "Ganho de massa", "Reabilitacao", "Geral"].map(o =>
                <option key={o} value={o}>{o}</option>)}
              {objetivo && !["Hipertrofia", "Emagrecimento", "Forca", "Resistencia", "Condicionamento", "Ganho de massa", "Reabilitacao", "Geral"].includes(objetivo) &&
                <option value={objetivo}>{objetivo}</option>}
            </select>
          </label>
        </div>
      </section>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 md:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="rounded-lg bg-yellow-400 px-3 py-2 text-sm font-black text-black">02</span>
            <div>
              <h2 className="text-xl font-bold">Divisoes e exercicios</h2>
              <p className="text-sm text-zinc-500">Monte ABC, ABCDE ou uma divisao com qualquer nome.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {[2, 3, 4, 5].map(n => (
              <button key={n} type="button" onClick={() => selecionarModelo(n)} className={botaoSecundario}>
                {Array.from({ length: n }, (_, i) => String.fromCharCode(65 + i)).join("")}
              </button>
            ))}
          </div>
        </div>

        <label className="mb-5 block max-w-md space-y-2 text-sm text-zinc-300">
          <span>Buscar exercicio no catalogo</span>
          <input className={campo} value={buscaExercicio} onChange={e => setBuscaExercicio(e.target.value)}
            placeholder="Ex.: supino, costas, pernas..." />
        </label>

        <div className="space-y-5">
          {divisoes.map((divisao, di) => (
            <div key={di} className="rounded-xl border border-zinc-800 bg-[#101010] p-4 md:p-6">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <label className="flex-1 space-y-2 text-sm font-bold text-zinc-300">
                  <span>Divisao {di + 1} (nome livre)</span>
                  <input className={campo} maxLength={60} required value={divisao.nome}
                    onChange={e => alterarDivisao(di, d => ({ ...d, nome: e.target.value }))}
                    placeholder="Ex.: A - Peito e triceps" />
                </label>
                <button type="button" onClick={() => setDivisoes(ds => ds.filter((_, i) => i !== di))}
                  disabled={divisoes.length === 1} className="rounded-lg px-3 py-2 text-sm font-bold text-red-400 disabled:opacity-30">
                  Remover divisao
                </button>
              </div>

              <div className="space-y-4">
                {divisao.exercicios.map((item, ei) => {
                  const opcoes = opcoesPara(item.tipoExecucao);
                  const disponiveis = catalogo.filter(e =>
                    e.id === item.exercicioId || catalogoFiltrado.some(f => f.id === e.id));
                  const grupos = disponiveis.reduce<Record<string, ExercicioCatalogo[]>>((acc, ex) => {
                    (acc[ex.grupoMuscular] ??= []).push(ex);
                    return acc;
                  }, {});
                  return (
                    <div key={ei} className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
                      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-bold text-yellow-400">Exercicio {ei + 1}</span>
                        <div className="flex gap-2">
                          <button type="button" title="Mover para cima" onClick={() => moverItem(di, ei, -1)}
                            disabled={ei === 0} className="rounded border border-zinc-700 px-3 py-1 text-sm disabled:opacity-30">↑</button>
                          <button type="button" title="Mover para baixo" onClick={() => moverItem(di, ei, 1)}
                            disabled={ei === divisao.exercicios.length - 1} className="rounded border border-zinc-700 px-3 py-1 text-sm disabled:opacity-30">↓</button>
                          <button type="button" title="Remover exercicio" disabled={divisao.exercicios.length === 1}
                            onClick={() => alterarDivisao(di, d => ({ ...d, exercicios: d.exercicios.filter((_, i) => i !== ei) }))}
                            className="rounded border border-red-900/60 px-3 py-1 text-sm text-red-400 disabled:opacity-30">Remover</button>
                        </div>
                      </div>

                      <div className="grid gap-3 md:grid-cols-6">
                        <label className="space-y-1 text-xs text-zinc-400 md:col-span-3">
                          <span>Exercicio</span>
                          <select className={campo} required value={item.exercicioId || ""}
                            onChange={e => alterarItem(di, ei, { exercicioId: Number(e.target.value) })}>
                            <option value="">Selecione um exercicio</option>
                            {Object.entries(grupos).sort(([a], [b]) => a.localeCompare(b)).map(([grupo, lista]) => (
                              <optgroup key={grupo} label={grupo}>
                                {lista.map(ex => <option key={ex.id} value={ex.id}>{ex.nome}</option>)}
                              </optgroup>
                            ))}
                          </select>
                        </label>
                        <label className="space-y-1 text-xs text-zinc-400">
                          <span>Series</span>
                          <select className={campo} value={item.series} onChange={e => alterarItem(di, ei, { series: Number(e.target.value) })}>
                            {Array.from({ length: 12 }, (_, i) => i + 1).map(n => <option key={n}>{n}</option>)}
                          </select>
                        </label>
                        <label className="space-y-1 text-xs text-zinc-400 md:col-span-2">
                          <span>Tipo</span>
                          <select className={campo} value={item.tipoExecucao} onChange={e => {
                            const tipo = e.target.value as ItemTreino["tipoExecucao"];
                            alterarItem(di, ei, { tipoExecucao: tipo, repeticoes: opcoesPara(tipo)[0] });
                          }}>
                            <option value="REPETICOES">Repeticoes</option>
                            <option value="SEGUNDOS">Segundos</option>
                            <option value="MINUTOS">Minutos</option>
                            <option value="LIVRE">Livre</option>
                          </select>
                        </label>
                        <label className="space-y-1 text-xs text-zinc-400 md:col-span-2">
                          <span>{item.tipoExecucao === "MINUTOS" ? "Minutos" : item.tipoExecucao === "SEGUNDOS" ? "Segundos" : "Repeticoes"}</span>
                          <select className={campo} value={opcoes.includes(item.repeticoes) ? item.repeticoes : "PERSONALIZAR"}
                            onChange={e => alterarItem(di, ei, { repeticoes: e.target.value === "PERSONALIZAR" ? "" : e.target.value })}>
                            {opcoes.map(op => <option key={op} value={op}>{op}</option>)}
                            <option value="PERSONALIZAR">Personalizar...</option>
                          </select>
                          {!opcoes.includes(item.repeticoes) && <input className={campo} maxLength={40}
                            value={item.repeticoes} onChange={e => alterarItem(di, ei, { repeticoes: e.target.value })}
                            placeholder="Ex.: 10-15 ou 12/10/8" />}
                        </label>
                        <label className="space-y-1 text-xs text-zinc-400 md:col-span-2">
                          <span>Descanso</span>
                          <select className={campo} value={item.descansoSegundos}
                            onChange={e => alterarItem(di, ei, { descansoSegundos: Number(e.target.value) })}>
                            {descansos.map(n => <option key={n} value={n}>{n === 0 ? "Sem descanso" : n + " segundos"}</option>)}
                          </select>
                        </label>
                        <label className="space-y-1 text-xs text-zinc-400 md:col-span-2">
                          <span>Carga (opcional)</span>
                          <input className={campo} maxLength={100} value={item.carga}
                            onChange={e => alterarItem(di, ei, { carga: e.target.value })} placeholder="Ex.: 20 kg ou livre" />
                        </label>
                        <label className="space-y-1 text-xs text-zinc-400 md:col-span-6">
                          <span>Observacoes (opcional)</span>
                          <input className={campo} maxLength={500} value={item.observacao}
                            onChange={e => alterarItem(di, ei, { observacao: e.target.value })}
                            placeholder="Ex.: manter postura, aumentar carga gradualmente..." />
                        </label>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" onClick={() => alterarDivisao(di, d => ({ ...d, exercicios: [...d.exercicios, novoItem()] }))}
                  disabled={divisao.exercicios.length >= 30} className={botaoSecundario}>+ Adicionar exercicio</button>
                <button type="button" onClick={() => setCriandoExercicio(di)} className="rounded-lg border border-yellow-400/40 px-3 py-2 text-sm font-semibold text-yellow-400 hover:bg-yellow-400/10">
                  + Cadastrar exercicio novo
                </button>
              </div>
              {criandoExercicio === di && (
                <div className="mt-4 grid gap-3 rounded-lg border border-yellow-400/30 bg-yellow-400/5 p-4 md:grid-cols-3">
                  <label className="space-y-1 text-xs text-zinc-400">
                    <span>Nome do novo exercicio</span>
                    <input className={campo} maxLength={120} value={nomeExercicio}
                      onChange={e => setNomeExercicio(e.target.value)} placeholder="Nome do exercicio" />
                  </label>
                  <label className="space-y-1 text-xs text-zinc-400">
                    <span>Grupo muscular</span>
                    <select className={campo} value={grupoExercicio} onChange={e => setGrupoExercicio(e.target.value)}>
                      {gruposMusculares.map(g => <option key={g} value={g}>{g}</option>)}
                    </select>
                  </label>
                  <div className="flex items-end gap-2">
                    <button type="button" onClick={adicionarExercicio} disabled={!nomeExercicio.trim()}
                      className="rounded-lg bg-yellow-400 px-4 py-2.5 text-sm font-bold text-black disabled:opacity-40">Adicionar</button>
                    <button type="button" onClick={() => setCriandoExercicio(null)} className={botaoSecundario}>Cancelar</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        <button type="button" onClick={() => setDivisoes(d => [...d, ...novasDivisoes(1).map(x => ({ ...x, nome: String.fromCharCode(65 + d.length) }))])}
          disabled={divisoes.length >= 12} className="mt-5 rounded-lg border border-dashed border-yellow-400/60 px-5 py-3 text-sm font-bold text-yellow-400 hover:bg-yellow-400/10 disabled:opacity-40">
          + Adicionar divisao
        </button>
      </section>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 md:p-8">
        <div className="mb-5 flex items-center gap-3">
          <span className="rounded-lg bg-yellow-400 px-3 py-2 text-sm font-black text-black">03</span>
          <div>
            <h2 className="text-xl font-bold">Atribuir a alunos</h2>
            <p className="text-sm text-zinc-500">Opcional. O mesmo modelo pode atender varios alunos desta academia.</p>
          </div>
        </div>
        <input className={campo} value={buscaAluno} onChange={e => setBuscaAluno(e.target.value)}
          placeholder="Pesquisar aluno pelo nome" />
        <div className="mt-4 max-h-52 space-y-2 overflow-y-auto rounded-xl border border-zinc-800 p-3">
          {alunos.filter(a => a.nome.toLowerCase().includes(buscaAluno.toLowerCase())).map(a => (
            <label key={a.id} className="flex cursor-pointer items-center gap-3 rounded-lg p-2 text-sm text-zinc-300 hover:bg-zinc-900">
              <input type="checkbox" className="h-4 w-4 accent-yellow-400" checked={alunosIds.includes(a.id!)}
                onChange={e => setAlunosIds(ids => e.target.checked ? [...ids, a.id!] : ids.filter(x => x !== a.id))} />
              <span>{a.nome}</span>
            </label>
          ))}
          {alunos.length === 0 && <p className="p-3 text-sm text-zinc-500">{carregando ? "Carregando alunos..." : "Nenhum aluno ativo disponivel. Voce pode salvar o modelo e atribuir depois."}</p>}
        </div>
        <p className="mt-3 text-sm text-yellow-400">{alunosIds.length} aluno(s) selecionado(s)</p>
      </section>

      <div className="flex flex-wrap justify-end gap-3 pb-12">
        <Link href="/treino" className="rounded-lg border border-zinc-700 px-6 py-3 font-bold text-zinc-300 hover:bg-zinc-900">Cancelar</Link>
        <button type="submit" disabled={salvando || carregando || catalogo.length === 0}
          className="rounded-lg bg-yellow-400 px-7 py-3 font-black text-black transition hover:bg-yellow-300 disabled:opacity-50">
          {salvando ? "Salvando..." : treinoExistente ? "Salvar alteracoes" : "Cadastrar treino"}
        </button>
      </div>
    </form>
  );
}
