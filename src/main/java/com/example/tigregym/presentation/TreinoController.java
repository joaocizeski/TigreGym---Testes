package com.example.tigregym.presentation;

import com.example.tigregym.application.DTOs.*;
import com.example.tigregym.application.interfaces.ITreinoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/treinos")
@Tag(name="Treinos",description="Biblioteca de treinos da academia, exercicios e atribuicoes para alunos")
public class TreinoController {

    @Autowired private ITreinoService treinoService;

    @GetMapping
    @Operation(summary="Listar treinos",description="Retorna somente os treinos da empresa autenticada, inclusive os excluidos no fim da lista.")
    public ResponseEntity<List<TreinoResponse>> listar() {
        return ResponseEntity.ok(treinoService.listar());
    }

    @GetMapping("/exercicios")
    @Operation(summary="Catalogo de exercicios",description="Disponibiliza exercicios pre-cadastrados e personalizados da empresa.")
    public ResponseEntity<List<ExercicioResponse>> exercicios() {
        return ResponseEntity.ok(treinoService.listarExercicios());
    }

    @PostMapping("/exercicios")
    @Operation(summary="Cadastrar exercicio",description="Adiciona um exercicio personalizado ao catalogo da empresa autenticada.")
    public ResponseEntity<?> criarExercicio(@RequestBody ExercicioRequest request) {
        try {
            return ResponseEntity.status(201).body(treinoService.criarExercicio(request.nome(),request.grupoMuscular()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/aluno/{alunoId}")
    @Operation(summary="Treinos de um aluno",description="Consulta treinos ativos atribuidos a um aluno da mesma empresa.")
    public ResponseEntity<?> listarDoAluno(@PathVariable Long alunoId) {
        try {
            return ResponseEntity.ok(treinoService.buscarDoAluno(alunoId));
        } catch (NoSuchElementException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/{id}")
    @Operation(summary="Buscar treino",description="Consulta uma ficha de treino com divisoes e exercicios pelo ID.")
    public ResponseEntity<TreinoResponse> buscar(@PathVariable Long id) {
        TreinoResponse treino = treinoService.buscar(id);
        return treino == null ? ResponseEntity.notFound().build() : ResponseEntity.ok(treino);
    }

    @PostMapping
    @Operation(summary="Criar treino",description="Cadastra treino personalizado, divisoes, exercicios e alunos selecionados.")
    public ResponseEntity<?> criar(@RequestBody TreinoRequest request) {
        try {
            return ResponseEntity.status(201).body(treinoService.salvar(request,0L));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/{id}")
    @Operation(summary="Editar treino",description="Atualiza ficha e atribuicoes sem criar outro cadastro.")
    public ResponseEntity<?> editar(@PathVariable Long id,@RequestBody TreinoRequest request) {
        try {
            return ResponseEntity.ok(treinoService.salvar(request,id));
        } catch (NoSuchElementException e) {
            return ResponseEntity.notFound().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/{id}/excluir")
    @Operation(summary="Excluir treino",description="Marca o treino como EXCLUIDO, preservando o historico na listagem.")
    public ResponseEntity<Void> excluir(@PathVariable Long id) {
        return treinoService.excluir(id) ?
                ResponseEntity.ok().build() : ResponseEntity.notFound().build();
    }
}
