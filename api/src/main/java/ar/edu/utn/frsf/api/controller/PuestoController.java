package ar.edu.utn.frsf.api.controller;

import ar.edu.utn.frsf.api.dto.PuestoDTO;
import ar.edu.utn.frsf.api.model.Puesto;
import ar.edu.utn.frsf.api.service.PuestoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/puestos")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class PuestoController {

    private final PuestoService puestoService;

    @GetMapping
    public ResponseEntity<List<Puesto>> listar() {
        return ResponseEntity.ok(puestoService.listarActivos());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Puesto> obtenerPorId(@PathVariable Long id) {
        return ResponseEntity.ok(puestoService.obtenerPorId(id));
    }

    @PostMapping
    public ResponseEntity<Puesto> crear(@Valid @RequestBody PuestoDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(puestoService.crear(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Puesto> modificar(@PathVariable Long id, @Valid @RequestBody PuestoDTO dto) {
        return ResponseEntity.ok(puestoService.modificar(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(
            @PathVariable Long id,
            @RequestHeader(value = "X-Usuario", defaultValue = "CONSULTOR") String usuario) {
        puestoService.eliminar(id, usuario);
        return ResponseEntity.noContent().build();
    }
}
