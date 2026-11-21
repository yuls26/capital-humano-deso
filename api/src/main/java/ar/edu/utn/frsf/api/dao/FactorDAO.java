package ar.edu.utn.frsf.api.dao;

import ar.edu.utn.frsf.api.model.Factor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface FactorDAO extends JpaRepository<Factor, Long> {
    List<Factor> findByActivoTrue();
    List<Factor> findByCompetenciaIdAndActivoTrueOrderByNroOrdenAsc(Long competenciaId);
    boolean existsByCodigo(String codigo);
    boolean existsByNombreIgnoreCase(String nombre);
    boolean existsByCompetenciaIdAndNroOrdenAndActivoTrue(Long competenciaId, Integer nroOrden);
    boolean existsByCompetenciaIdAndActivoTrue(Long competenciaId);
}