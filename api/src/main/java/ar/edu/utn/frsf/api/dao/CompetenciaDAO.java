package ar.edu.utn.frsf.api.dao;

import ar.edu.utn.frsf.api.model.Competencia;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface CompetenciaDAO extends JpaRepository<Competencia, Long> {
    List<Competencia> findByActivoTrue();
    Optional<Competencia> findByCodigoAndActivoTrue(String codigo);
    boolean existsByCodigo(String codigo);
    boolean existsByNombreIgnoreCase(String nombre);
}