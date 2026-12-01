export interface ExercicioCatalogo {
  id: number;
  nome: string;
  grupoMuscular: string;
}

export interface ItemTreino {
  exercicioId: number;
  series: number;
  tipoExecucao: "REPETICOES" | "MINUTOS" | "SEGUNDOS" | "LIVRE";
  repeticoes: string;
  descansoSegundos: number;
  carga: string;
  observacao: string;
}

export interface DivisaoTreino {
  nome: string;
  exercicios: ItemTreino[];
}

export interface TreinoRequest {
  nome: string;
  objetivo: string;
  divisoes: DivisaoTreino[];
  alunosIds: number[];
}

export interface Treino extends Omit<TreinoRequest, "divisoes"> {
  id: number;
  status: "ATIVO" | "EXCLUIDO";
  divisoes: Array<{
    id: number;
    nome: string;
    exercicios: Array<ItemTreino & {
      id: number;
      nomeExercicio: string;
      grupoMuscular: string;
    }>;
  }>;
}
