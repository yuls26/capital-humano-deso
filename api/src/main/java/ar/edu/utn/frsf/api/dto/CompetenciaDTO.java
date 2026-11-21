package ar.edu.utn.frsf.api.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CompetenciaDTO {

    @NotBlank(message = "El código es obligatorio")
    private String codigo;

    @NotBlank(message = "El nombre es obligatorio")
    private String nombre;

    @NotBlank(message = "La descripción es obligatoria")
    private String descripcion;
}