import api from "./api";
import { ExercicioCatalogo, Treino, TreinoRequest } from "../types/treino";

export async function buscarListaTreinos(): Promise<Treino[]> {
  const resposta = await api.get<Treino[]>("/treinos");
  return resposta.data;
}

export async function buscarTreinoPorId(id: number): Promise<Treino> {
  const resposta = await api.get<Treino>("/treinos/" + id);
  return resposta.data;
}

export async function buscarTreinosDoAluno(id: number): Promise<Treino[]> {
  const resposta = await api.get<Treino[]>("/treinos/aluno/" + id);
  return resposta.data;
}

export async function buscarExercicios(): Promise<ExercicioCatalogo[]> {
  const resposta = await api.get<ExercicioCatalogo[]>("/treinos/exercicios");
  return resposta.data;
}

export async function cadastrarExercicio(nome: string, grupoMuscular: string): Promise<ExercicioCatalogo> {
  const resposta = await api.post<ExercicioCatalogo>("/treinos/exercicios", { nome, grupoMuscular });
  return resposta.data;
}

export async function salvarTreino(treino: TreinoRequest): Promise<Treino> {
  const resposta = await api.post<Treino>("/treinos", treino);
  return resposta.data;
}

export async function atualizarTreino(id: number, treino: TreinoRequest): Promise<Treino> {
  const resposta = await api.put<Treino>("/treinos/" + id, treino);
  return resposta.data;
}

export async function excluirTreino(id: number): Promise<void> {
  await api.delete("/treinos/" + id + "/excluir");
}
