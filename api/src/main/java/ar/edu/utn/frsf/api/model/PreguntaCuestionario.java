package ar.edu.utn.frsf.api.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "preguntas_cuestionario")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PreguntaCuestionario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "bloque_id", nullable = false)
    @JsonIgnore
    private BloqueCuestionario bloque;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "pregunta_id", nullable = false)
    private Pregunta pregunta;

    @Column(nullable = false)
    private Integer ordenEnBloque;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "item_seleccionado_id")
    private ItemOpcionRespuesta itemSeleccionado; // Null hasta que el candidato responda
}