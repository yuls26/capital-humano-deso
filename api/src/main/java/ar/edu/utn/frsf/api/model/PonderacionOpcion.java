package ar.edu.utn.frsf.api.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "ponderaciones_opcion")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PonderacionOpcion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pregunta_id", nullable = false)
    @JsonIgnore
    private Pregunta pregunta;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "item_opcion_id", nullable = false)
    private ItemOpcionRespuesta itemOpcion;

    @Column(nullable = false)
    private Double ponderacion; // Valor >= 0, la suma de la pregunta debe dar 10
}
