package ar.edu.utn.frsf.api.service;

import ar.edu.utn.frsf.api.dao.RegistroAuditoriaDAO;
import ar.edu.utn.frsf.api.model.RegistroAuditoria;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AuditoriaService {

    private final RegistroAuditoriaDAO registroAuditoriaDAO;

    public void registrarBajaLogica(String entidad, Long idEntidad, String usuarioResponsable) {
        String usuario = (usuarioResponsable == null || usuarioResponsable.isBlank())
                ? "CONSULTOR_SISTEMA"
                : usuarioResponsable.toUpperCase();

        RegistroAuditoria registro = RegistroAuditoria.builder()
                .entidadAfectada(entidad)
                .idEntidad(idEntidad)
                .accion("BAJA_LOGICA")
                .usuarioResponsable(usuario)
                .fechaHora(LocalDateTime.now())
                .build();

        registroAuditoriaDAO.save(registro);
    }
}