package ar.edu.utn.frsf.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.time.LocalDate;

@Data
public class CandidatoDTO {

    @NotNull(message = "El Nro de Candidato es obligatorio")
    private Integer nroCandidato;

    @NotBlank(message = "El nombre es obligatorio")
    private String nombre;

    @NotBlank(message = "El apellido es obligatorio")
    private String apellido;

    @NotBlank(message = "El tipo de documento es obligatorio")
    private String tipoDocumento;

    @NotBlank(message = "El número de documento es obligatorio")
    private String nroDocumento;

    @NotNull(message = "La fecha de nacimiento es obligatoria")
    private LocalDate fechaNacimiento;

    @NotBlank(message = "El género es obligatorio")
    private String genero;

    @NotBlank(message = "La nacionalidad es obligatoria")
    private String nacionalidad;

    @NotBlank(message = "El email es obligatorio")
    private String email;

    @NotBlank(message = "La escolaridad es obligatoria")
    private String escolaridad;

    @NotBlank(message = "La clave es obligatoria")
    private String claveIngreso;
}