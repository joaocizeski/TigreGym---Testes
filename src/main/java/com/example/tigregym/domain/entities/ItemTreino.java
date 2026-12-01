package com.example.tigregym.domain.entities;
import jakarta.persistence.*;
import lombok.*;
@Entity @Getter @Setter @NoArgsConstructor @EqualsAndHashCode(onlyExplicitlyIncluded = true)
public class ItemTreino {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) @EqualsAndHashCode.Include
    private Long id;
    @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="divisao_id")
    private DivisaoTreino divisao;
    @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="exercicio_id")
    private Exercicio exercicio;
    private Integer ordem;
    private Integer series;
    private String tipoExecucao;
    private String repeticoes;
    private Integer descansoSegundos;
    private String carga;
    @Column(length=500) private String observacao;
}
