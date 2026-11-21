package ar.edu.utn.frsf.api.dao;

import ar.edu.utn.frsf.api.model.Evaluacion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface EvaluacionDAO extends JpaRepository<Evaluacion, Long> {
}
