package ar.edu.utn.frsf.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class FactorDTO {

    @NotBlank(message = "El código es obligatorio")
    private String codigo;

    @NotBlank(message = "El nombre es obligatorio")
    private String nombre;

    @NotBlank(message = "La descripción es obligatoria")
    private String descripcion;

    @NotNull(message = "El número de orden es obligatorio")
    private Integer nroOrden;

    @NotNull(message = "Debe seleccionar una competencia")
    private Long competenciaId;
}