package ar.edu.utn.frsf.api.controller;

import ar.edu.utn.frsf.api.dto.CandidatoDTO;
import ar.edu.utn.frsf.api.model.Candidato;
import ar.edu.utn.frsf.api.service.CandidatoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/candidatos")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class CandidatoController {

    private final CandidatoService candidatoService;

    @GetMapping
    public ResponseEntity<List<Candidato>> listar() {
        return ResponseEntity.ok(candidatoService.listarActivos());
    }

    @PostMapping
    public ResponseEntity<Candidato> crear(@RequestBody CandidatoDTO dto) {
        return ResponseEntity.ok(candidatoService.crear(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Candidato> actualizar(@PathVariable Long id, @RequestBody CandidatoDTO dto) {
        return ResponseEntity.ok(candidatoService.actualizar(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        candidatoService.eliminar(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/importar-csv")
    public ResponseEntity<Object> importarCsv(@RequestParam("file") MultipartFile file) {
        return ResponseEntity.ok(candidatoService.importarCsv(file));
    }
}