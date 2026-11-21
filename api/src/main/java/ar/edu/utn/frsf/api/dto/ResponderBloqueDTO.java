package ar.edu.utn.frsf.api.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.util.List;

@Data
public class ResponderBloqueDTO {

    @NotEmpty(message = "Debe enviar las respuestas del bloque")
    @Valid
    private List<RespuestaItemDTO> respuestas;

    @Data
    public static class RespuestaItemDTO {
        @NotNull(message = "El ID de la pregunta del cuestionario es obligatorio")
        private Long preguntaCuestionarioId;

        @NotNull(message = "Debe seleccionar una opción de respuesta")
        private Long itemSeleccionadoId;
    }
}