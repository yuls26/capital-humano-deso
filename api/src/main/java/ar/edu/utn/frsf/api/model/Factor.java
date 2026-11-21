package ar.edu.utn.frsf.api.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "factores")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Factor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String codigo;

    @Column(nullable = false, unique = true)
    private String nombre;

    @Column(nullable = false, length = 500)
    private String descripcion;

    @Column(nullable = false)
    private Integer nroOrden;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "competencia_id", nullable = false)
    private Competencia competencia;

    @Builder.Default
    @Column(nullable = false)
    private Boolean activo = true;
}
