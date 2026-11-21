package ar.edu.utn.frsf.api.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.util.List;

@Data
public class PuestoDTO {

    @NotBlank(message = "El código es obligatorio")
    private String codigo;

    @NotBlank(message = "El nombre es obligatorio")
    private String nombre;

    @NotBlank(message = "La descripción es obligatoria")
    private String descripcion;

    @NotBlank(message = "La empresa es obligatoria")
    private String empresa;

    @NotEmpty(message = "El puesto debe tener al menos una competencia asociada")
    @Valid
    private List<CaracteristicaDTO> caracteristicas;

    @Data
    public static class CaracteristicaDTO {
        @NotNull(message = "El ID de la competencia es obligatorio")
        private Long competenciaId;

        @NotNull(message = "La ponderación requerida es obligatoria")
        private Double ponderacionRequerida; // Entre 0 y 10
    }
}