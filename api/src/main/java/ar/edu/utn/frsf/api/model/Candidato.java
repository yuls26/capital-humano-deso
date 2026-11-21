package ar.edu.utn.frsf.api.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Table(name = "candidatos")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Candidato {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private Integer nroCandidato; // Clave unica de negocio del CSV

    @Column(nullable = false)
    private String apellido;

    @Column(nullable = false)
    private String nombre;

    @Column(nullable = false, length = 10)
    private String tipoDocumento; // DNI, LE, LC, PP
    @Column
    private String claveIngreso;

    @Column(nullable = false)
    private String nroDocumento;

    @Column(nullable = false)
    private LocalDate fechaNacimiento;

    @Column(nullable = false, length = 1)
    private String genero; // H / M

    @Column(nullable = false)
    private String nacionalidad;

    @Column(nullable = false)
    private String email;

    @Column(nullable = false)
    private String escolaridad;

    @Builder.Default
    @Column(nullable = false)
    private Boolean eliminado = false;
}