package com.example.tigregym.application.DTOs;
import java.util.List;
public record TreinoRequest(String nome,String objetivo,List<DivisaoRequest> divisoes,List<Long> alunosIds) {
    public record DivisaoRequest(String nome,List<ItemRequest> exercicios) {}
    public record ItemRequest(Long exercicioId,Integer series,String tipoExecucao,
            String repeticoes,Integer descansoSegundos,String carga,String observacao) {}
}
