package ar.edu.utn.frsf.api.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.util.List;

@Data
public class PreguntaDTO {

    @NotBlank(message = "El nombre es obligatorio")
    private String nombre;

    @NotBlank(message = "El enunciado es obligatorio")
    private String enunciado;

    private String descripcion; // Opcional

    @NotNull(message = "Debe seleccionar un factor")
    private Long factorId;

    @NotNull(message = "Debe seleccionar una opción de respuesta")
    private Long opcionRespuestaId;

    @NotEmpty(message = "Debe definir las ponderaciones para cada ítem de respuesta")
    @Valid
    private List<PonderacionDTO> ponderaciones;

    @Data
    public static class PonderacionDTO {
        @NotNull(message = "El ID del ítem de respuesta es obligatorio")
        private Long itemOpcionId;

        @NotNull(message = "La ponderación es obligatoria")
        private Double ponderacion;
    }
}