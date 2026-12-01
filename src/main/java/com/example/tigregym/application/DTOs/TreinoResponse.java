package com.example.tigregym.application.DTOs;
import com.example.tigregym.domain.entities.*;
import java.util.*;
public record TreinoResponse(Long id,String nome,String objetivo,EnumStatusTreino status,
        List<Long> alunosIds,List<DivisaoResponse> divisoes) {
    public TreinoResponse(Treino treino) {
        this(treino.getId(),treino.getNome(),treino.getObjetivo(),treino.getStatus(),
                treino.getAlunos().stream().map(Aluno::getId).sorted().toList(),
                treino.getDivisoes().stream().sorted(Comparator.comparingInt(DivisaoTreino::getOrdem))
                        .map(DivisaoResponse::new).toList());
    }
    public record DivisaoResponse(Long id,String nome,List<ItemResponse> exercicios) {
        public DivisaoResponse(DivisaoTreino divisao) {
            this(divisao.getId(),divisao.getNome(),
                    divisao.getExercicios().stream().sorted(Comparator.comparingInt(ItemTreino::getOrdem))
                            .map(ItemResponse::new).toList());
        }
    }
    public record ItemResponse(Long id,Long exercicioId,String nomeExercicio,String grupoMuscular,
            Integer series,String tipoExecucao,String repeticoes,Integer descansoSegundos,
            String carga,String observacao) {
        public ItemResponse(ItemTreino item) {
            this(item.getId(),item.getExercicio().getId(),item.getExercicio().getNome(),
                    item.getExercicio().getGrupoMuscular(),item.getSeries(),item.getTipoExecucao(),
                    item.getRepeticoes(),item.getDescansoSegundos(),item.getCarga(),item.getObservacao());
        }
    }
}
