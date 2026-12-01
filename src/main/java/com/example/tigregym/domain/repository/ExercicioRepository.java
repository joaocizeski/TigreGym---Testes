package com.example.tigregym.domain.repository;
import com.example.tigregym.domain.entities.Exercicio;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.*;
@Repository
public interface ExercicioRepository extends JpaRepository<Exercicio,Long> {
    List<Exercicio> findByEmpresa_IdOrderByGrupoMuscularAscNomeAsc(Long empresaId);
    Optional<Exercicio> findByIdAndEmpresa_Id(Long id,Long empresaId);
    boolean existsByEmpresa_IdAndNomeIgnoreCase(Long empresaId,String nome);
}
