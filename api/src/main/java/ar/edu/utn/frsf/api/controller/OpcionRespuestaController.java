package ar.edu.utn.frsf.api.controller;

import ar.edu.utn.frsf.api.dto.OpcionRespuestaDTO;
import ar.edu.utn.frsf.api.model.OpcionRespuesta;
import ar.edu.utn.frsf.api.service.OpcionRespuestaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/opciones-respuesta")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class OpcionRespuestaController {

    private final OpcionRespuestaService opcionRespuestaService;

    @GetMapping
    public ResponseEntity<List<OpcionRespuesta>> listar(@RequestParam(required = false) String nombre) {
        if (nombre != null && !nombre.isBlank()) {
            return ResponseEntity.ok(opcionRespuestaService.buscar(nombre));
        }
        return ResponseEntity.ok(opcionRespuestaService.listarActivas());
    }

    @GetMapping("/{id}")
    public ResponseEntity<OpcionRespuesta> obtenerPorId(@PathVariable Long id) {
        return ResponseEntity.ok(opcionRespuestaService.obtenerPorId(id));
    }

    @PostMapping
    public ResponseEntity<OpcionRespuesta> crear(@Valid @RequestBody OpcionRespuestaDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(opcionRespuestaService.crear(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<OpcionRespuesta> modificar(@PathVariable Long id, @Valid @RequestBody OpcionRespuestaDTO dto) {
        return ResponseEntity.ok(opcionRespuestaService.modificar(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(
            @PathVariable Long id,
            @RequestHeader(value = "X-Usuario", defaultValue = "CONSULTOR") String usuario) {
        opcionRespuestaService.eliminar(id, usuario);
        return ResponseEntity.noContent().build();
    }
}
