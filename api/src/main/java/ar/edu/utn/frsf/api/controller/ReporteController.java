package ar.edu.utn.frsf.api.controller;

import ar.edu.utn.frsf.api.service.ReporteService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/reportes")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class ReporteController {

    private final ReporteService reporteService;

    @GetMapping("/orden-merito/{puestoId}")
    public ResponseEntity<Object> ordenMerito(@PathVariable Long puestoId) {
        return ResponseEntity.ok(reporteService.generarOrdenMerito(puestoId));
    }

    @GetMapping("/cuestionarios")
    public ResponseEntity<Object> seguimientoCuestionarios() {
        return ResponseEntity.ok(reporteService.listarSeguimientoCuestionarios());
    }

    @GetMapping("/auditoria-bajas")
    public ResponseEntity<Object> auditoriaBajas() {
        return ResponseEntity.ok(reporteService.listarAuditoriaBajas());
    }
}