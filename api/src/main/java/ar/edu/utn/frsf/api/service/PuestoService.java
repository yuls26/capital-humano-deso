package ar.edu.utn.frsf.api.service;

import ar.edu.utn.frsf.api.dao.CuestionarioDAO;
import ar.edu.utn.frsf.api.dao.PuestoDAO;
import ar.edu.utn.frsf.api.dto.PuestoDTO;
import ar.edu.utn.frsf.api.exception.ReglaNegocioException;
import ar.edu.utn.frsf.api.model.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
@RequiredArgsConstructor
public class PuestoService {

    private final PuestoDAO puestoDAO;
    private final CompetenciaService competenciaService;
    private final CuestionarioDAO cuestionarioDAO;
    private final AuditoriaService auditoriaService;

    public List<Puesto> listarActivos() {
        return puestoDAO.findByActivoTrue();
    }

    public Puesto obtenerPorId(Long id) {
        return puestoDAO.findById(id)
                .filter(Puesto::getActivo)
                .orElseThrow(() -> new ReglaNegocioException("Puesto no encontrado"));
    }

    @Transactional
    public Puesto crear(PuestoDTO dto) {
        String codigo = dto.getCodigo().trim().toUpperCase();
        String nombre = dto.getNombre().trim();

        if (puestoDAO.existsByCodigo(codigo)) {
            throw new ReglaNegocioException("Ya existe un puesto con el código " + codigo);
        }
        if (puestoDAO.existsByNombreIgnoreCase(nombre)) {
            throw new ReglaNegocioException("Ya existe un puesto con el nombre " + nombre);
        }

        Puesto puesto = Puesto.builder()
                .codigo(codigo)
                .nombre(nombre)
                .descripcion(dto.getDescripcion().trim())
                .empresa(dto.getEmpresa().trim())
                .activo(true)
                .build();

        List<CaracteristicaPuesto> caracteristicas = construirCaracteristicas(dto.getCaracteristicas(), puesto);
        puesto.getCaracteristicas().addAll(caracteristicas);

        return puestoDAO.save(puesto);
    }

    @Transactional
    public Puesto modificar(Long id, PuestoDTO dto) {
        Puesto puesto = obtenerPorId(id);
        verificarNoTieneEvaluacionesActivas(id, "modificar");

        String codigo = dto.getCodigo().trim().toUpperCase();
        String nombre = dto.getNombre().trim();

        if (!puesto.getCodigo().equals(codigo) && puestoDAO.existsByCodigo(codigo)) {
            throw new ReglaNegocioException("Ya existe otro puesto con el código " + codigo);
        }
        if (!puesto.getNombre().equalsIgnoreCase(nombre) && puestoDAO.existsByNombreIgnoreCase(nombre)) {
            throw new ReglaNegocioException("Ya existe otro puesto con el nombre " + nombre);
        }

        puesto.setCodigo(codigo);
        puesto.setNombre(nombre);
        puesto.setDescripcion(dto.getDescripcion().trim());
        puesto.setEmpresa(dto.getEmpresa().trim());

        puesto.getCaracteristicas().clear();
        puesto.getCaracteristicas().addAll(construirCaracteristicas(dto.getCaracteristicas(), puesto));

        return puestoDAO.save(puesto);
    }

    @Transactional
    public void eliminar(Long id, String usuarioResponsable) {
        Puesto puesto = obtenerPorId(id);
        verificarNoTieneEvaluacionesActivas(id, "eliminar");

        puesto.setActivo(false);
        puestoDAO.save(puesto);
        auditoriaService.registrarBajaLogica("Puesto", id, usuarioResponsable);
    }

    private void verificarNoTieneEvaluacionesActivas(Long puestoId, String accion) {
        List<EstadoCuestionario> estadosBloqueantes = List.of(
                EstadoCuestionario.ACTIVO,
                EstadoCuestionario.EN_PROCESO
        );
        if (cuestionarioDAO.existsByEvaluacionPuestoIdAndEstadoIn(puestoId, estadosBloqueantes)) {
            throw new ReglaNegocioException("No se puede " + accion + " el puesto porque tiene evaluaciones activas o en proceso");
        }
    }

    private List<CaracteristicaPuesto> construirCaracteristicas(List<PuestoDTO.CaracteristicaDTO> dtos, Puesto puesto) {
        Set<Long> competenciasUsadas = new HashSet<>();
        List<CaracteristicaPuesto> lista = new ArrayList<>();

        for (PuestoDTO.CaracteristicaDTO cDto : dtos) {
            if (!competenciasUsadas.add(cDto.getCompetenciaId())) {
                throw new ReglaNegocioException("No puede asociar la misma competencia más de una vez al puesto");
            }
            if (cDto.getPonderacionRequerida() < 0 || cDto.getPonderacionRequerida() > 10) {
                throw new ReglaNegocioException("La ponderación requerida debe estar entre 0 y 10");
            }

            Competencia competencia = competenciaService.obtenerPorId(cDto.getCompetenciaId());

            lista.add(CaracteristicaPuesto.builder()
                    .puesto(puesto)
                    .competencia(competencia)
                    .ponderacionRequerida(cDto.getPonderacionRequerida())
                    .build());
        }

        return lista;
    }
}