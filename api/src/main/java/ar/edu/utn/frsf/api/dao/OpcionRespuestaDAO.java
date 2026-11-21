package ar.edu.utn.frsf.api.dao;

import ar.edu.utn.frsf.api.model.OpcionRespuesta;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface OpcionRespuestaDAO extends JpaRepository<OpcionRespuesta, Long> {
    List<OpcionRespuesta> findByActivoTrue();
    boolean existsByNombreIgnoreCaseAndActivoTrue(String nombre);
}