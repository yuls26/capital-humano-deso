package ar.edu.utn.frsf.api.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "registros_auditoria")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RegistroAuditoria {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String entidadAfectada;

    @Column(nullable = false)
    private Long idEntidad;

    @Column(nullable = false)
    private String accion; // Ej: "BAJA_LOGICA"

    @Column(nullable = false)
    private String usuarioResponsable;

    @Column(nullable = false)
    private LocalDateTime fechaHora;
}