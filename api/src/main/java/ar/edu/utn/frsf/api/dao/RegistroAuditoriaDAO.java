package ar.edu.utn.frsf.api.dao;

import ar.edu.utn.frsf.api.model.RegistroAuditoria;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface RegistroAuditoriaDAO extends JpaRepository<RegistroAuditoria, Long> {
}
