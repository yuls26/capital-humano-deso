package ar.edu.utn.frsf.api.controller;

import ar.edu.utn.frsf.api.dto.FactorDTO;
import ar.edu.utn.frsf.api.model.Factor;
import ar.edu.utn.frsf.api.service.FactorService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/factores")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class FactorController {

    private final FactorService factorService;

    @GetMapping
    public ResponseEntity<List<Factor>> listar(@RequestParam(required = false) Long competenciaId) {
        if (competenciaId != null) {
            return ResponseEntity.ok(factorService.listarPorCompetencia(competenciaId));
        }
        return ResponseEntity.ok(factorService.listarActivos());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Factor> obtenerPorId(@PathVariable Long id) {
        return ResponseEntity.ok(factorService.obtenerPorId(id));
    }

    @PostMapping
    public ResponseEntity<Factor> crear(@Valid @RequestBody FactorDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(factorService.crear(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Factor> modificar(@PathVariable Long id, @Valid @RequestBody FactorDTO dto) {
        return ResponseEntity.ok(factorService.modificar(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(
            @PathVariable Long id,
            @RequestHeader(value = "X-Usuario", defaultValue = "CONSULTOR") String usuario) {
        factorService.eliminar(id, usuario);
        return ResponseEntity.noContent().build();
    }
}