package ar.edu.utn.frsf.api.dao;

import ar.edu.utn.frsf.api.model.Candidato;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface CandidatoDAO extends JpaRepository<Candidato, Long> {
    List<Candidato> findByEliminadoFalse();
    Optional<Candidato> findByNroCandidato(Integer nroCandidato);
    Optional<Candidato> findByTipoDocumentoAndNroDocumentoAndEliminadoFalse(String tipoDocumento, String nroDocumento);
}
