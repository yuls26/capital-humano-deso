package ar.edu.utn.frsf.api.dao;

import ar.edu.utn.frsf.api.model.Pregunta;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface PreguntaDAO extends JpaRepository<Pregunta, Long> {
    List<Pregunta> findByActivoTrue();
    List<Pregunta> findByFactorIdAndActivoTrue(Long factorId);
    boolean existsByFactorIdAndActivoTrue(Long factorId);
    boolean existsByOpcionRespuestaIdAndActivoTrue(Long opcionRespuestaId);
}