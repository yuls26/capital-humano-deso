package ar.edu.utn.frsf.api.controller;

import ar.edu.utn.frsf.api.dto.PreguntaDTO;
import ar.edu.utn.frsf.api.model.Pregunta;
import ar.edu.utn.frsf.api.service.PreguntaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/preguntas")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class PreguntaController {

    private final PreguntaService preguntaService;

    @GetMapping
    public ResponseEntity<List<Pregunta>> listar(
            @RequestParam(required = false) Long factorId,
            @RequestParam(required = false) String competencia,
            @RequestParam(required = false) String factor,
            @RequestParam(required = false) String nombre) {
        if (factorId != null) {
            return ResponseEntity.ok(preguntaService.listarPorFactor(factorId));
        }
        if ((competencia != null && !competencia.isBlank())
                || (factor != null && !factor.isBlank())
                || (nombre != null && !nombre.isBlank())) {
            return ResponseEntity.ok(preguntaService.buscar(competencia, factor, nombre));
        }
        return ResponseEntity.ok(preguntaService.listarActivas());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Pregunta> obtenerPorId(@PathVariable Long id) {
        return ResponseEntity.ok(preguntaService.obtenerPorId(id));
    }

    @PostMapping
    public ResponseEntity<Pregunta> crear(@Valid @RequestBody PreguntaDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(preguntaService.crear(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Pregunta> modificar(@PathVariable Long id, @Valid @RequestBody PreguntaDTO dto) {
        return ResponseEntity.ok(preguntaService.modificar(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(
            @PathVariable Long id,
            @RequestHeader(value = "X-Usuario", defaultValue = "CONSULTOR") String usuario) {
        preguntaService.eliminar(id, usuario);
        return ResponseEntity.noContent().build();
    }
}