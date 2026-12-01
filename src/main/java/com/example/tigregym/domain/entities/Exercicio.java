package com.example.tigregym.domain.entities;
import jakarta.persistence.*;
import lombok.*;
@Entity @Getter @Setter @NoArgsConstructor @EqualsAndHashCode(onlyExplicitlyIncluded = true)
public class Exercicio {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) @EqualsAndHashCode.Include
    private Long id;
    @Column(nullable=false,length=120) private String nome;
    @Column(nullable=false,length=60) private String grupoMuscular;
    @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="empresa_id")
    private Empresa empresa;
}
