package ar.edu.utn.frsf.api.controller;

import ar.edu.utn.frsf.api.dto.LoginCandidatoDTO;
import ar.edu.utn.frsf.api.dto.LoginConsultorDTO;
import ar.edu.utn.frsf.api.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/consultor")
    public ResponseEntity<Object> loginConsultor(@Valid @RequestBody LoginConsultorDTO dto) {
        return ResponseEntity.ok(authService.loginConsultor(dto));
    }

    @PostMapping("/candidato")
    public ResponseEntity<Object> loginCandidato(@Valid @RequestBody LoginCandidatoDTO dto) {
        return ResponseEntity.ok(authService.loginCandidato(dto));
    }
}