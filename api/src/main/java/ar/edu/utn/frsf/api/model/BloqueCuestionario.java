package ar.edu.utn.frsf.api.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "bloques_cuestionario")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BloqueCuestionario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cuestionario_id", nullable = false)
    @JsonIgnore
    private Cuestionario cuestionario;

    @Column(nullable = false)
    private Integer numeroBloque; // Paso del wizard: 1, 2, 3...

    @Builder.Default
    @Column(nullable = false)
    private Boolean respondido = false;

    @OneToMany(mappedBy = "bloque", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("ordenEnBloque ASC")
    @Builder.Default
    private List<PreguntaCuestionario> preguntas = new ArrayList<>();
}
