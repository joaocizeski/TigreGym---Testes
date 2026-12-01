package com.example.tigregym.domain.entities;
import jakarta.persistence.*;
import lombok.*;
import java.util.*;
@Entity @Getter @Setter @NoArgsConstructor @EqualsAndHashCode(onlyExplicitlyIncluded = true)
public class Treino {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) @EqualsAndHashCode.Include
    private Long id;
    @Column(nullable=false,length=120) private String nome;
    @Column(length=120) private String objetivo;
    @Enumerated(EnumType.STRING) @Column(nullable=false)
    private EnumStatusTreino status=EnumStatusTreino.ATIVO;
    @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="empresa_id")
    private Empresa empresa;
    // Um modelo pode atender varios alunos da mesma academia.
    @ManyToMany
    @JoinTable(name="treino_aluno",
        joinColumns=@JoinColumn(name="treino_id"),
        inverseJoinColumns=@JoinColumn(name="aluno_id"))
    private Set<Aluno> alunos=new HashSet<>();
    @OneToMany(mappedBy="treino",cascade=CascadeType.ALL,orphanRemoval=true)
    private List<DivisaoTreino> divisoes=new ArrayList<>();
}
