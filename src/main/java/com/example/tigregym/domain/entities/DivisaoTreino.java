package com.example.tigregym.domain.entities;
import jakarta.persistence.*;
import lombok.*;
import java.util.*;
@Entity @Getter @Setter @NoArgsConstructor @EqualsAndHashCode(onlyExplicitlyIncluded = true)
public class DivisaoTreino {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) @EqualsAndHashCode.Include
    private Long id;
    @Column(nullable=false,length=60) private String nome;
    @Column(nullable=false) private Integer ordem;
    @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="treino_id")
    private Treino treino;
    @OneToMany(mappedBy="divisao",cascade=CascadeType.ALL,orphanRemoval=true)
    private List<ItemTreino> exercicios=new ArrayList<>();
}
