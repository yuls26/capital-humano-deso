package ar.edu.utn.frsf.api.config;

import ar.edu.utn.frsf.api.dao.UsuarioConsultorDAO;
import ar.edu.utn.frsf.api.model.UsuarioConsultor;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UsuarioConsultorDAO usuarioConsultorDAO;

    @Override
    public void run(String... args) {
        if (usuarioConsultorDAO.count() == 0) {
            UsuarioConsultor admin = UsuarioConsultor.builder()
                    .username("ADMIN")
                    .password("admin123")
                    .nombreCompleto("Consultor Principal")
                    .build();
            usuarioConsultorDAO.save(admin);
        }
    }
}