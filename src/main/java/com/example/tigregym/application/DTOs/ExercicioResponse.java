package com.example.tigregym.application.DTOs;
import com.example.tigregym.domain.entities.Exercicio;
public record ExercicioResponse(Long id,String nome,String grupoMuscular) {
    public ExercicioResponse(Exercicio exercicio) {
        this(exercicio.getId(),exercicio.getNome(),exercicio.getGrupoMuscular());
    }
}
