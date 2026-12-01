package com.example.tigregym.domain.repository;
import com.example.tigregym.domain.entities.*;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.*;
@Repository
public interface TreinoRepository extends JpaRepository<Treino,Long> {
    List<Treino> findByEmpresa_IdOrderByStatusAscIdDesc(Long empresaId);
    Optional<Treino> findByIdAndEmpresa_IdAndStatus(Long id,Long empresaId,EnumStatusTreino status);
    List<Treino> findDistinctByEmpresa_IdAndAlunos_IdAndStatus(Long empresaId,Long alunoId,EnumStatusTreino status);
}
