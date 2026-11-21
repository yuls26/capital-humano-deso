package ar.edu.utn.frsf.api.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "items_opcion_respuesta")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ItemOpcionRespuesta {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Integer ordenVisualizacion;

    @Column(nullable = false)
    private String descripcion;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "opcion_respuesta_id", nullable = false)
    @JsonIgnore
    private OpcionRespuesta opcionRespuesta;
}
