package ar.edu.utn.frsf.api.dao;

import ar.edu.utn.frsf.api.model.Puesto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface PuestoDAO extends JpaRepository<Puesto, Long> {
    List<Puesto> findByActivoTrue();
    boolean existsByCodigo(String codigo);
    boolean existsByNombreIgnoreCase(String nombre);
    boolean existsByCaracteristicasCompetenciaIdAndActivoTrue(Long competenciaId);
}