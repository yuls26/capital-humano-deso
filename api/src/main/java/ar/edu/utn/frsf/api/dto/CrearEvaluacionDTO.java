package ar.edu.utn.frsf.api.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.util.List;

@Data
public class CrearEvaluacionDTO {

    @NotNull(message = "Debe seleccionar un puesto")
    private Long puestoId;

    @NotEmpty(message = "Debe seleccionar al menos un candidato")
    private List<Long> candidatosIds;
}