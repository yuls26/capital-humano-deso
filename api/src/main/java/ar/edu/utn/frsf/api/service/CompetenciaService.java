package ar.edu.utn.frsf.api.service;

import ar.edu.utn.frsf.api.dao.CompetenciaDAO;
import ar.edu.utn.frsf.api.dao.FactorDAO;
import ar.edu.utn.frsf.api.dao.PuestoDAO;
import ar.edu.utn.frsf.api.dto.CompetenciaDTO;
import ar.edu.utn.frsf.api.exception.ReglaNegocioException;
import ar.edu.utn.frsf.api.model.Competencia;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CompetenciaService {

    private final CompetenciaDAO competenciaDAO;
    private final FactorDAO factorDAO;
    private final PuestoDAO puestoDAO;
    private final AuditoriaService auditoriaService;

    public List<Competencia> listarActivas() {
        return competenciaDAO.findByActivoTrue();
    }

    public Competencia obtenerPorId(Long id) {
        return competenciaDAO.findById(id)
                .filter(Competencia::getActivo)
                .orElseThrow(() -> new ReglaNegocioException("Competencia no encontrada"));
    }

    @Transactional
    public Competencia crear(CompetenciaDTO dto) {
        String codigo = dto.getCodigo().trim().toUpperCase();
        String nombre = dto.getNombre().trim();

        if (competenciaDAO.existsByCodigo(codigo)) {
            throw new ReglaNegocioException("Ya existe una competencia con el código " + codigo);
        }
        if (competenciaDAO.existsByNombreIgnoreCase(nombre)) {
            throw new ReglaNegocioException("Ya existe una competencia con el nombre " + nombre);
        }

        Competencia competencia = Competencia.builder()
                .codigo(codigo)
                .nombre(nombre)
                .descripcion(dto.getDescripcion().trim())
                .activo(true)
                .build();

        return competenciaDAO.save(competencia);
    }

    @Transactional
    public Competencia modificar(Long id, CompetenciaDTO dto) {
        Competencia competencia = obtenerPorId(id);
        String codigo = dto.getCodigo().trim().toUpperCase();
        String nombre = dto.getNombre().trim();

        if (!competencia.getCodigo().equals(codigo) && competenciaDAO.existsByCodigo(codigo)) {
            throw new ReglaNegocioException("Ya existe otra competencia con el código " + codigo);
        }
        if (!competencia.getNombre().equalsIgnoreCase(nombre) && competenciaDAO.existsByNombreIgnoreCase(nombre)) {
            throw new ReglaNegocioException("Ya existe otra competencia con el nombre " + nombre);
        }

        competencia.setCodigo(codigo);
        competencia.setNombre(nombre);
        competencia.setDescripcion(dto.getDescripcion().trim());

        return competenciaDAO.save(competencia);
    }

    @Transactional
    public void eliminar(Long id, String usuarioResponsable) {
        Competencia competencia = obtenerPorId(id);

        if (factorDAO.existsByCompetenciaIdAndActivoTrue(id)) {
            throw new ReglaNegocioException("No se puede eliminar la competencia porque posee factores activos asociados");
        }
        if (puestoDAO.existsByCaracteristicasCompetenciaIdAndActivoTrue(id)) {
            throw new ReglaNegocioException("No se puede eliminar la competencia porque está asociada a uno o más puestos activos");
        }

        competencia.setActivo(false);
        competenciaDAO.save(competencia);
        auditoriaService.registrarBajaLogica("Competencia", id, usuarioResponsable);
    }
}