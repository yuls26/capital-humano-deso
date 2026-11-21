package ar.edu.utn.frsf.api.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.util.List;

@Data
public class OpcionRespuestaDTO {

    @NotBlank(message = "El nombre es obligatorio")
    private String nombre;

    @NotBlank(message = "La descripción es obligatoria")
    private String descripcion;

    @NotEmpty(message = "Debe ingresar al menos un ítem de respuesta")
    @Valid
    private List<ItemDTO> items;

    @Data
    public static class ItemDTO {
        @NotNull(message = "El orden de visualización es obligatorio")
        private Integer ordenVisualizacion;

        @NotBlank(message = "La descripción del ítem es obligatoria")
        private String descripcion;
    }
}