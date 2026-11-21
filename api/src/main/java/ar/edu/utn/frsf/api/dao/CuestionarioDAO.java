package ar.edu.utn.frsf.api.dao;

import ar.edu.utn.frsf.api.model.Cuestionario;
import ar.edu.utn.frsf.api.model.EstadoCuestionario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface CuestionarioDAO extends JpaRepository<Cuestionario, Long> {
    List<Cuestionario> findByCandidatoIdAndEstadoIn(Long candidatoId, List<EstadoCuestionario> estados);
    Optional<Cuestionario> findByCandidatoIdAndClaveIngresoAndEstadoIn(
            Long candidatoId, String claveIngreso, List<EstadoCuestionario> estados);
    List<Cuestionario> findByEvaluacionPuestoIdAndEstado(Long puestoId, EstadoCuestionario estado);
    boolean existsByBloquesPreguntasPreguntaIdAndEstadoIn(Long preguntaId, List<EstadoCuestionario> estados);
    boolean existsByEvaluacionPuestoIdAndEstadoIn(Long puestoId, List<EstadoCuestionario> estados);
}