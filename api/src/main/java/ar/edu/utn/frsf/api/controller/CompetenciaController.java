package ar.edu.utn.frsf.api.controller;

import ar.edu.utn.frsf.api.dto.CompetenciaDTO;
import ar.edu.utn.frsf.api.model.Competencia;
import ar.edu.utn.frsf.api.service.CompetenciaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/competencias")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class CompetenciaController {

    private final CompetenciaService competenciaService;

    @GetMapping
    public ResponseEntity<List<Competencia>> listar() {
        return ResponseEntity.ok(competenciaService.listarActivas());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Competencia> obtenerPorId(@PathVariable Long id) {
        return ResponseEntity.ok(competenciaService.obtenerPorId(id));
    }

    @PostMapping
    public ResponseEntity<Competencia> crear(@Valid @RequestBody CompetenciaDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(competenciaService.crear(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Competencia> modificar(@PathVariable Long id, @Valid @RequestBody CompetenciaDTO dto) {
        return ResponseEntity.ok(competenciaService.modificar(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(
            @PathVariable Long id,
            @RequestHeader(value = "X-Usuario", defaultValue = "CONSULTOR") String usuario) {
        competenciaService.eliminar(id, usuario);
        return ResponseEntity.noContent().build();
    }
}
