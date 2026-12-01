package com.example.tigregym.application.services;

import com.example.tigregym.application.DTOs.*;
import com.example.tigregym.application.interfaces.ITreinoService;
import com.example.tigregym.application.interfaces.IUsuarioService;
import com.example.tigregym.domain.entities.*;
import com.example.tigregym.domain.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional
public class TreinoService implements ITreinoService {

    @Autowired private TreinoRepository treinoRepository;
    @Autowired private ExercicioRepository exercicioRepository;
    @Autowired private AlunoRepository alunoRepository;
    @Autowired private EmpresaRepository empresaRepository;
    @Autowired private IUsuarioService usuarioService;

    // Os ids da empresa sempre saem do JWT validado, nunca do corpo enviado pelo navegador.
    private Long empresaId() {
        var usuario = usuarioService.getUsuarioLogado();
        boolean funcionario = usuario.authorities().stream().anyMatch(a ->
                a.getAuthority().equals("ROLE_ADMIN") || a.getAuthority().equals("ROLE_USER"));
        if (!funcionario || usuario.empresa_id() == null) {
            throw new AccessDeniedException("Acesso restrito aos usuarios da academia");
        }
        return usuario.empresa_id();
    }

    @Override
    public List<TreinoResponse> listar() {
        return treinoRepository.findByEmpresa_IdOrderByStatusAscIdDesc(empresaId())
                .stream().map(TreinoResponse::new).toList();
    }

    @Override
    public TreinoResponse buscar(Long id) {
        var treino = treinoRepository.findByIdAndEmpresa_IdAndStatus(
                id, empresaId(), EnumStatusTreino.ATIVO).orElse(null);
        return treino == null ? null : new TreinoResponse(treino);
    }

    @Override
    public List<TreinoResponse> buscarDoAluno(Long alunoId) {
        Long empresaId = empresaId();
        var aluno = alunoRepository.findByIdAndEmpresa_IdAndStatusNot(
                alunoId, empresaId, EnumStatusAluno.EXCLUIDO).orElse(null);
        if (aluno == null) {
            throw new NoSuchElementException("Aluno nao encontrado nesta academia");
        }
        return treinoRepository.findDistinctByEmpresa_IdAndAlunos_IdAndStatus(
                        empresaId, alunoId, EnumStatusTreino.ATIVO)
                .stream().map(TreinoResponse::new).toList();
    }

    @Override
    public TreinoResponse salvar(TreinoRequest request, Long id) {
        Long empresaId = empresaId();
        if (request == null || vazio(request.nome()) || request.nome().length() > 120 ||
                (request.objetivo() != null && request.objetivo().length() > 120)) {
            throw new IllegalArgumentException("Informe um nome de treino valido (ate 120 caracteres)");
        }
        if (request.divisoes() == null || request.divisoes().isEmpty() ||
                request.divisoes().size() > 12) {
            throw new IllegalArgumentException("O treino precisa de 1 a 12 divisoes");
        }
        Treino treino;
        if (id == 0L) {
            treino = new Treino();
            treino.setEmpresa(empresaRepository.findById(empresaId)
                    .orElseThrow(() -> new IllegalArgumentException("Empresa nao encontrada")));
        } else {
            treino = treinoRepository.findByIdAndEmpresa_IdAndStatus(
                    id, empresaId, EnumStatusTreino.ATIVO)
                    .orElseThrow(() -> new NoSuchElementException("Treino nao encontrado"));
        }

        Set<Aluno> alunos = new HashSet<>();
        if (request.alunosIds() != null) {
            for (Long alunoId : request.alunosIds()) {
                if (alunoId == null) {
                    throw new IllegalArgumentException("Aluno invalido");
                }
                Aluno aluno = alunoRepository.findByIdAndEmpresa_IdAndStatusNot(
                        alunoId, empresaId, EnumStatusAluno.EXCLUIDO)
                        .orElseThrow(() -> new IllegalArgumentException("Aluno nao pertence a esta academia"));
                if (aluno.getStatus() != EnumStatusAluno.ATIVO) {
                    throw new IllegalArgumentException("Nao e possivel atribuir treino a aluno bloqueado");
                }
                alunos.add(aluno);
            }
        }

        List<DivisaoTreino> divisoes = new ArrayList<>();
        int ordemDivisao = 0;
        for (TreinoRequest.DivisaoRequest divisaoRequest : request.divisoes()) {
            if (divisaoRequest == null || vazio(divisaoRequest.nome()) ||
                    divisaoRequest.nome().length() > 60 || divisaoRequest.exercicios() == null ||
                    divisaoRequest.exercicios().isEmpty() || divisaoRequest.exercicios().size() > 30) {
                throw new IllegalArgumentException("Cada divisao precisa de nome e 1 a 30 exercicios");
            }
            DivisaoTreino divisao = new DivisaoTreino();
            divisao.setTreino(treino);
            divisao.setNome(divisaoRequest.nome().trim());
            divisao.setOrdem(ordemDivisao++);
            int ordemExercicio = 0;
            for (TreinoRequest.ItemRequest itemRequest : divisaoRequest.exercicios()) {
                if (itemRequest == null || itemRequest.exercicioId() == null ||
                        itemRequest.series() == null || itemRequest.series() < 1 || itemRequest.series() > 20 ||
                        itemRequest.descansoSegundos() == null || itemRequest.descansoSegundos() < 0 ||
                        itemRequest.descansoSegundos() > 600 || vazio(itemRequest.repeticoes()) ||
                        itemRequest.repeticoes().length() > 40 ||
                        (itemRequest.carga() != null && itemRequest.carga().length() > 100) ||
                        (itemRequest.observacao() != null && itemRequest.observacao().length() > 500)) {
                    throw new IllegalArgumentException("Confira as series, repeticoes e descanso dos exercicios");
                }
                String tipo = itemRequest.tipoExecucao() == null ? "REPETICOES" : itemRequest.tipoExecucao();
                if (!Set.of("REPETICOES", "MINUTOS", "SEGUNDOS", "LIVRE").contains(tipo)) {
                    throw new IllegalArgumentException("Tipo de execucao invalido");
                }
                Exercicio exercicio = exercicioRepository.findByIdAndEmpresa_Id(
                        itemRequest.exercicioId(), empresaId)
                        .orElseThrow(() -> new IllegalArgumentException("Exercicio nao pertence a esta academia"));
                ItemTreino item = new ItemTreino();
                item.setDivisao(divisao);
                item.setOrdem(ordemExercicio++);
                item.setExercicio(exercicio);
                item.setSeries(itemRequest.series());
                item.setTipoExecucao(tipo);
                item.setRepeticoes(itemRequest.repeticoes().trim());
                item.setDescansoSegundos(itemRequest.descansoSegundos());
                item.setCarga(itemRequest.carga() == null ? "" : itemRequest.carga().trim());
                item.setObservacao(itemRequest.observacao() == null ? "" : itemRequest.observacao().trim());
                divisao.getExercicios().add(item);
            }
            divisoes.add(divisao);
        }

        treino.setNome(request.nome().trim());
        treino.setObjetivo(request.objetivo() == null ? "" : request.objetivo().trim());
        treino.getAlunos().clear();
        treino.getAlunos().addAll(alunos);
        // OrphanRemoval substitui os detalhes antigos sem apagar o modelo do treino.
        treino.getDivisoes().clear();
        treino.getDivisoes().addAll(divisoes);
        return new TreinoResponse(treinoRepository.save(treino));
    }

    @Override
    public boolean excluir(Long id) {
        Treino treino = treinoRepository.findByIdAndEmpresa_IdAndStatus(
                id, empresaId(), EnumStatusTreino.ATIVO).orElse(null);
        if (treino == null) return false;
        treino.setStatus(EnumStatusTreino.EXCLUIDO);
        treino.getAlunos().clear();
        treinoRepository.save(treino);
        return true;
    }

    @Override
    public List<ExercicioResponse> listarExercicios() {
        Long empresaId = empresaId();
        var existentes = exercicioRepository.findByEmpresa_IdOrderByGrupoMuscularAscNomeAsc(empresaId);
        Set<String> nomes = existentes.stream().map(e -> e.getNome().toLowerCase(Locale.ROOT))
                .collect(Collectors.toSet());
        Empresa empresa = empresaRepository.findById(empresaId)
                .orElseThrow(() -> new IllegalArgumentException("Empresa nao encontrada"));
        // Catalogo inicial: o usuario escolhe na lista em vez de escrever cada exercicio.
        String[][] padroes = {
            {"Peito", "Supino reto", "Supino inclinado", "Supino com halteres", "Crucifixo", "Crossover", "Flexao de braco", "Peck deck"},
            {"Costas", "Puxada frontal", "Remada curvada", "Remada baixa", "Remada unilateral", "Pulldown", "Barra fixa", "Levantamento terra"},
            {"Pernas", "Agachamento livre", "Leg press 45", "Cadeira extensora", "Mesa flexora", "Cadeira flexora", "Afundo", "Stiff", "Agachamento hack"},
            {"Gluteos", "Elevacao pelvica", "Cadeira abdutora", "Gluteo na polia", "Coice na maquina"},
            {"Ombros", "Desenvolvimento com halteres", "Elevacao lateral", "Elevacao frontal", "Crucifixo inverso", "Face pull"},
            {"Biceps", "Rosca direta", "Rosca alternada", "Rosca martelo", "Rosca scott", "Rosca concentrada"},
            {"Triceps", "Triceps pulley", "Triceps frances", "Triceps testa", "Triceps corda", "Mergulho no banco"},
            {"Abdomen", "Prancha abdominal", "Abdominal supra", "Abdominal infra", "Abdominal bicicleta", "Elevacao de pernas"},
            {"Panturrilhas", "Panturrilha em pe", "Panturrilha sentado", "Panturrilha no leg press"},
            {"Cardio", "Esteira", "Bicicleta ergometrica", "Eliptico", "Escada", "Remo ergometrico", "Pular corda"}
        };
        List<Exercicio> novos = new ArrayList<>();
        for (String[] grupo : padroes) {
            for (int i = 1; i < grupo.length; i++) {
                if (nomes.add(grupo[i].toLowerCase(Locale.ROOT))) {
                    Exercicio exercicio = new Exercicio();
                    exercicio.setNome(grupo[i]);
                    exercicio.setGrupoMuscular(grupo[0]);
                    exercicio.setEmpresa(empresa);
                    novos.add(exercicio);
                }
            }
        }
        if (!novos.isEmpty()) exercicioRepository.saveAll(novos);
        return exercicioRepository.findByEmpresa_IdOrderByGrupoMuscularAscNomeAsc(empresaId)
                .stream().map(ExercicioResponse::new).toList();
    }

    @Override
    public ExercicioResponse criarExercicio(String nome, String grupoMuscular) {
        Long empresaId = empresaId();
        if (vazio(nome) || nome.trim().length() > 120 ||
                vazio(grupoMuscular) || grupoMuscular.trim().length() > 60) {
            throw new IllegalArgumentException("Informe nome e grupo muscular validos");
        }
        if (exercicioRepository.existsByEmpresa_IdAndNomeIgnoreCase(empresaId, nome.trim())) {
            throw new IllegalArgumentException("Este exercicio ja existe no catalogo");
        }
        Exercicio exercicio = new Exercicio();
        exercicio.setNome(nome.trim());
        exercicio.setGrupoMuscular(grupoMuscular.trim());
        exercicio.setEmpresa(empresaRepository.findById(empresaId)
                .orElseThrow(() -> new IllegalArgumentException("Empresa nao encontrada")));
        return new ExercicioResponse(exercicioRepository.save(exercicio));
    }

    private boolean vazio(String texto) {
        return texto == null || texto.isBlank();
    }
}
