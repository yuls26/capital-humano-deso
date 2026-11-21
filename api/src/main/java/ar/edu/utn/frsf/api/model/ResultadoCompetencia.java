package ar.edu.utn.frsf.api.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "resultados_competencia")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ResultadoCompetencia {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cuestionario_id", nullable = false)
    @JsonIgnore
    private Cuestionario cuestionario;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "competencia_id", nullable = false)
    private Competencia competencia;

    @Column(nullable = false)
    private Double puntajeObtenido;
}