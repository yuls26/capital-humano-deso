package ar.edu.utn.frsf.api.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "competencias")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Competencia {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String codigo;

    @Column(nullable = false, unique = true)
    private String nombre;

    @Column(nullable = false, length = 500)
    private String descripcion;

    @Builder.Default
    @Column(nullable = false)
    private Boolean activo = true; // Para baja logica
}