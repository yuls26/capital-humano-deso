package ar.edu.utn.frsf.api.controller;

import ar.edu.utn.frsf.api.dto.CrearEvaluacionDTO;
import ar.edu.utn.frsf.api.dto.ResponderBloqueDTO;
import ar.edu.utn.frsf.api.model.Cuestionario;
import ar.edu.utn.frsf.api.model.Evaluacion;
import ar.edu.utn.frsf.api.service.EvaluacionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/evaluaciones")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class EvaluacionController {

    private final EvaluacionService evaluacionService;

    @PostMapping
    public ResponseEntity<Evaluacion> crearEvaluacion(@Valid @RequestBody CrearEvaluacionDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(evaluacionService.crearEvaluacion(dto));
    }

    @GetMapping("/cuestionarios/{id}")
    public ResponseEntity<Cuestionario> obtenerCuestionario(@PathVariable Long id) {
        return ResponseEntity.ok(evaluacionService.obtenerCuestionario(id));
    }

    @PostMapping("/cuestionarios/{id}/bloques/{numeroBloque}")
    public ResponseEntity<Cuestionario> responderBloque(
            @PathVariable Long id,
            @PathVariable Integer numeroBloque,
            @Valid @RequestBody ResponderBloqueDTO dto) {
        return ResponseEntity.ok(evaluacionService.responderBloque(id, numeroBloque, dto));
    }
}