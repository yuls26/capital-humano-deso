package ar.edu.utn.frsf.api.service;

import ar.edu.utn.frsf.api.dao.CandidatoDAO;
import ar.edu.utn.frsf.api.dao.CuestionarioDAO;
import ar.edu.utn.frsf.api.dao.UsuarioConsultorDAO;
import ar.edu.utn.frsf.api.dto.LoginCandidatoDTO;
import ar.edu.utn.frsf.api.dto.LoginConsultorDTO;
import ar.edu.utn.frsf.api.exception.ReglaNegocioException;
import ar.edu.utn.frsf.api.model.Candidato;
import ar.edu.utn.frsf.api.model.Cuestionario;
import ar.edu.utn.frsf.api.model.EstadoCuestionario;
import ar.edu.utn.frsf.api.model.UsuarioConsultor;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UsuarioConsultorDAO usuarioConsultorDAO;
    private final CandidatoDAO candidatoDAO;
    private final CuestionarioDAO cuestionarioDAO;

    public Map<String, Object> loginConsultor(LoginConsultorDTO dto) {
        String userUpper = dto.getUsername().trim().toUpperCase();
        UsuarioConsultor consultor = usuarioConsultorDAO
                .findByUsernameAndPassword(userUpper, dto.getPassword())
                .orElseThrow(() -> new ReglaNegocioException("Usuario o contraseña incorrectos"));

        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("rol", "CONSULTOR");
        respuesta.put("id", consultor.getId());
        respuesta.put("username", consultor.getUsername());
        respuesta.put("nombreCompleto", consultor.getNombreCompleto());
        return respuesta;
    }

    @Transactional
    public Map<String, Object> loginCandidato(LoginCandidatoDTO dto) {
        String tipoDoc = dto.getTipoDocumento().trim().toUpperCase();
        String nroDoc = dto.getNroDocumento().trim();
        String clave = dto.getClaveIngreso().trim();

        Candidato candidato = candidatoDAO
                .findByTipoDocumentoAndNroDocumentoAndEliminadoFalse(tipoDoc, nroDoc)
                .orElseThrow(() -> new ReglaNegocioException("Los datos ingresados no corresponden a un candidato habilitado"));

        List<EstadoCuestionario> estadosHabilitados = List.of(
                EstadoCuestionario.ACTIVO,
                EstadoCuestionario.EN_PROCESO
        );

        Cuestionario cuestionario = cuestionarioDAO
                .findByCandidatoIdAndClaveIngresoAndEstadoIn(candidato.getId(), clave, estadosHabilitados)
                .orElseThrow(() -> new ReglaNegocioException("Clave de ingreso inválida o cuestionario ya finalizado/expirado"));

        // Actualizamos auditoria de acceso (CU026 / CU028)
        cuestionario.setUltimoIngreso(LocalDateTime.now());
        cuestionario.setCantidadAccesos(cuestionario.getCantidadAccesos() + 1);
        cuestionarioDAO.save(cuestionario);

        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("rol", "CANDIDATO");
        respuesta.put("candidatoId", candidato.getId());
        respuesta.put("nombreCompleto", candidato.getNombre() + " " + candidato.getApellido());
        respuesta.put("cuestionarioId", cuestionario.getId());
        respuesta.put("puestoNombre", cuestionario.getEvaluacion().getPuesto().getNombre());
        return respuesta;
    }
}