package com.example.tigregym.application.interfaces;
import com.example.tigregym.application.DTOs.*;
import java.util.List;
public interface ITreinoService {
    List<TreinoResponse> listar();
    TreinoResponse buscar(Long id);
    List<TreinoResponse> buscarDoAluno(Long alunoId);
    TreinoResponse salvar(TreinoRequest request,Long id);
    boolean excluir(Long id);
    List<ExercicioResponse> listarExercicios();
    ExercicioResponse criarExercicio(String nome,String grupoMuscular);
}
