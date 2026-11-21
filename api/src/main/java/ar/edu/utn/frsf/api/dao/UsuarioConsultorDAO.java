package ar.edu.utn.frsf.api.dao;

import ar.edu.utn.frsf.api.model.UsuarioConsultor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface UsuarioConsultorDAO extends JpaRepository<UsuarioConsultor, Long> {
    Optional<UsuarioConsultor> findByUsernameAndPassword(String username, String password);
}
