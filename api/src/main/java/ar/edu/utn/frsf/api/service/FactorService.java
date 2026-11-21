package ar.edu.utn.frsf.api.service;

import ar.edu.utn.frsf.api.dao.FactorDAO;
import ar.edu.utn.frsf.api.dao.PreguntaDAO;
import ar.edu.utn.frsf.api.dto.FactorDTO;
import ar.edu.utn.frsf.api.exception.ReglaNegocioException;
import ar.edu.utn.frsf.api.model.Competencia;
import ar.edu.utn.frsf.api.model.Factor;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class FactorService {

    private final FactorDAO factorDAO;
    private final CompetenciaService competenciaService;
    private final PreguntaDAO preguntaDAO;
    private final AuditoriaService auditoriaService;

    public List<Factor> listarActivos() {
        return factorDAO.findByActivoTrue();
    }

    public List<Factor> listarPorCompetencia(Long competenciaId) {
        return factorDAO.findByCompetenciaIdAndActivoTrueOrderByNroOrdenAsc(competenciaId);
    }

    public Factor obtenerPorId(Long id) {
        return factorDAO.findById(id)
                .filter(Factor::getActivo)
                .orElseThrow(() -> new ReglaNegocioException("Factor no encontrado"));
    }

    @Transactional
    public Factor crear(FactorDTO dto) {
        String codigo = dto.getCodigo().trim().toUpperCase();
        String nombre = dto.getNombre().trim();

        if (factorDAO.existsByCodigo(codigo)) {
            throw new ReglaNegocioException("Ya existe un factor con el código " + codigo);
        }
        if (factorDAO.existsByNombreIgnoreCase(nombre)) {
            throw new ReglaNegocioException("Ya existe un factor con el nombre " + nombre);
        }

        Competencia competencia = competenciaService.obtenerPorId(dto.getCompetenciaId());

        if (factorDAO.existsByCompetenciaIdAndNroOrdenAndActivoTrue(competencia.getId(), dto.getNroOrden())) {
            throw new ReglaNegocioException("Ya existe un factor con el número de orden " + dto.getNroOrden() + " en esta competencia");
        }

        Factor factor = Factor.builder()
                .codigo(codigo)
                .nombre(nombre)
                .descripcion(dto.getDescripcion().trim())
                .nroOrden(dto.getNroOrden())
                .competencia(competencia)
                .activo(true)
                .build();

        return factorDAO.save(factor);
    }

    @Transactional
    public Factor modificar(Long id, FactorDTO dto) {
        Factor factor = obtenerPorId(id);
        String codigo = dto.getCodigo().trim().toUpperCase();
        String nombre = dto.getNombre().trim();

        if (!factor.getCodigo().equals(codigo) && factorDAO.existsByCodigo(codigo)) {
            throw new ReglaNegocioException("Ya existe otro factor con el código " + codigo);
        }
        if (!factor.getNombre().equalsIgnoreCase(nombre) && factorDAO.existsByNombreIgnoreCase(nombre)) {
            throw new ReglaNegocioException("Ya existe otro factor con el nombre " + nombre);
        }

        Competencia competencia = competenciaService.obtenerPorId(dto.getCompetenciaId());

        boolean cambioCompetenciaOOrden = !factor.getCompetencia().getId().equals(competencia.getId())
                || !factor.getNroOrden().equals(dto.getNroOrden());

        if (cambioCompetenciaOOrden && factorDAO.existsByCompetenciaIdAndNroOrdenAndActivoTrue(competencia.getId(), dto.getNroOrden())) {
            throw new ReglaNegocioException("Ya existe un factor con el número de orden " + dto.getNroOrden() + " en la competencia seleccionada");
        }

        factor.setCodigo(codigo);
        factor.setNombre(nombre);
        factor.setDescripcion(dto.getDescripcion().trim());
        factor.setNroOrden(dto.getNroOrden());
        factor.setCompetencia(competencia);

        return factorDAO.save(factor);
    }

    @Transactional
    public void eliminar(Long id, String usuarioResponsable) {
        Factor factor = obtenerPorId(id);

        if (preguntaDAO.existsByFactorIdAndActivoTrue(id)) {
            throw new ReglaNegocioException("No se puede eliminar el factor porque posee preguntas activas asociadas");
        }

        factor.setActivo(false);
        factorDAO.save(factor);
        auditoriaService.registrarBajaLogica("Factor", id, usuarioResponsable);
    }
}