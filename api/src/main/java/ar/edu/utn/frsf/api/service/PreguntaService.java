package ar.edu.utn.frsf.api.service;

import ar.edu.utn.frsf.api.dao.CuestionarioDAO;
import ar.edu.utn.frsf.api.dao.PreguntaDAO;
import ar.edu.utn.frsf.api.dto.PreguntaDTO;
import ar.edu.utn.frsf.api.exception.ReglaNegocioException;
import ar.edu.utn.frsf.api.model.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PreguntaService {

    private final PreguntaDAO preguntaDAO;
    private final FactorService factorService;
    private final OpcionRespuestaService opcionRespuestaService;
    private final CuestionarioDAO cuestionarioDAO;
    private final AuditoriaService auditoriaService;

    public List<Pregunta> listarActivas() {
        return preguntaDAO.findByActivoTrue();
    }

    public List<Pregunta> listarPorFactor(Long factorId) {
        return preguntaDAO.findByFactorIdAndActivoTrue(factorId);
    }

    public List<Pregunta> buscar(String competencia, String factor, String nombre) {
        return preguntaDAO.findByActivoTrue().stream()
                .filter(p -> competencia == null || competencia.isBlank()
                        || (p.getFactor() != null && p.getFactor().getCompetencia() != null
                        && p.getFactor().getCompetencia().getNombre().toLowerCase().contains(competencia.trim().toLowerCase())))
                .filter(p -> factor == null || factor.isBlank()
                        || (p.getFactor() != null
                        && p.getFactor().getNombre().toLowerCase().contains(factor.trim().toLowerCase())))
                .filter(p -> nombre == null || nombre.isBlank()
                        || p.getNombre().toLowerCase().contains(nombre.trim().toLowerCase()))
                .toList();
    }

    public Pregunta obtenerPorId(Long id) {
        return preguntaDAO.findById(id)
                .filter(Pregunta::getActivo)
                .orElseThrow(() -> new ReglaNegocioException("Pregunta no encontrada"));
    }

    @Transactional
    public Pregunta crear(PreguntaDTO dto) {
        Factor factor = factorService.obtenerPorId(dto.getFactorId());
        validarDuplicadoEnFactor(factor.getId(), dto.getNombre(), dto.getEnunciado(), null);

        OpcionRespuesta opcionRespuesta = opcionRespuestaService.obtenerPorId(dto.getOpcionRespuestaId());
        List<PonderacionOpcion> ponderaciones = validarYConstruirPonderaciones(dto.getPonderaciones(), opcionRespuesta, null);

        Pregunta pregunta = Pregunta.builder()
                .nombre(dto.getNombre().trim())
                .enunciado(dto.getEnunciado().trim())
                .descripcion(dto.getDescripcion() != null ? dto.getDescripcion().trim() : null)
                .factor(factor)
                .opcionRespuesta(opcionRespuesta)
                .activo(true)
                .build();

        for (PonderacionOpcion p : ponderaciones) {
            p.setPregunta(pregunta);
            pregunta.getPonderaciones().add(p);
        }

        return preguntaDAO.save(pregunta);
    }

    @Transactional
    public Pregunta modificar(Long id, PreguntaDTO dto) {
        Pregunta pregunta = obtenerPorId(id);

        verificarNoEstaEnCuestionarioActivo(id, "modificar");

        Factor factor = factorService.obtenerPorId(dto.getFactorId());
        validarDuplicadoEnFactor(factor.getId(), dto.getNombre(), dto.getEnunciado(), id);

        OpcionRespuesta opcionRespuesta = opcionRespuestaService.obtenerPorId(dto.getOpcionRespuestaId());
        List<PonderacionOpcion> nuevasPonderaciones = validarYConstruirPonderaciones(dto.getPonderaciones(), opcionRespuesta, pregunta);

        pregunta.setNombre(dto.getNombre().trim());
        pregunta.setEnunciado(dto.getEnunciado().trim());
        pregunta.setDescripcion(dto.getDescripcion() != null ? dto.getDescripcion().trim() : null);
        pregunta.setFactor(factor);
        pregunta.setOpcionRespuesta(opcionRespuesta);

        pregunta.getPonderaciones().clear();
        pregunta.getPonderaciones().addAll(nuevasPonderaciones);

        return preguntaDAO.save(pregunta);
    }

    @Transactional
    public void eliminar(Long id, String usuarioResponsable) {
        Pregunta pregunta = obtenerPorId(id);

        verificarNoEstaEnCuestionarioActivo(id, "eliminar");

        pregunta.setActivo(false);
        preguntaDAO.save(pregunta);
        auditoriaService.registrarBajaLogica("Pregunta", id, usuarioResponsable);
    }

    private void validarDuplicadoEnFactor(Long factorId, String nombre, String enunciado, Long idExcluir) {
        List<Pregunta> existentes = preguntaDAO.findByFactorIdAndActivoTrue(factorId);
        for (Pregunta p : existentes) {
            if (Objects.equals(p.getId(), idExcluir)) continue;
            if (p.getNombre().equalsIgnoreCase(nombre.trim())) {
                throw new ReglaNegocioException("Ya existe una pregunta con ese nombre para el factor seleccionado");
            }
            if (p.getEnunciado().equalsIgnoreCase(enunciado.trim())) {
                throw new ReglaNegocioException("Ya existe una pregunta con ese enunciado para el factor seleccionado");
            }
        }
    }

    private void verificarNoEstaEnCuestionarioActivo(Long preguntaId, String accion) {
        List<EstadoCuestionario> estadosBloqueantes = List.of(
                EstadoCuestionario.ACTIVO,
                EstadoCuestionario.EN_PROCESO
        );
        if (cuestionarioDAO.existsByBloquesPreguntasPreguntaIdAndEstadoIn(preguntaId, estadosBloqueantes)) {
            throw new ReglaNegocioException("No se puede " + accion + " la pregunta porque forma parte de un cuestionario activo o en proceso");
        }
    }

    private List<PonderacionOpcion> validarYConstruirPonderaciones(
            List<PreguntaDTO.PonderacionDTO> ponderacionesDto,
            OpcionRespuesta opcionRespuesta,
            Pregunta preguntaExistente) {

        Map<Long, ItemOpcionRespuesta> mapaItems = opcionRespuesta.getItems().stream()
                .collect(Collectors.toMap(ItemOpcionRespuesta::getId, item -> item));

        if (ponderacionesDto.size() != mapaItems.size()) {
            throw new ReglaNegocioException("Debe ingresar una ponderación para cada uno de los " + mapaItems.size() + " ítems de la opción de respuesta seleccionada");
        }

        Set<Long> itemsProcesados = new HashSet<>();
        double sumaTotal = 0.0;
        List<PonderacionOpcion> resultado = new ArrayList<>();

        for (PreguntaDTO.PonderacionDTO pDto : ponderacionesDto) {
            ItemOpcionRespuesta item = mapaItems.get(pDto.getItemOpcionId());
            if (item == null) {
                throw new ReglaNegocioException("El ítem con ID " + pDto.getItemOpcionId() + " no pertenece a la opción de respuesta seleccionada");
            }
            if (!itemsProcesados.add(item.getId())) {
                throw new ReglaNegocioException("No puede repetir el mismo ítem de respuesta en las ponderaciones");
            }
            if (pDto.getPonderacion() < 0) {
                throw new ReglaNegocioException("Las ponderaciones no pueden ser negativas");
            }

            sumaTotal += pDto.getPonderacion();

            resultado.add(PonderacionOpcion.builder()
                    .pregunta(preguntaExistente)
                    .itemOpcion(item)
                    .ponderacion(pDto.getPonderacion())
                    .build());
        }

        if (Math.abs(sumaTotal - 10.0) > 0.001) {
            throw new ReglaNegocioException("La suma de las ponderaciones de todos los ítems debe ser exactamente 10 (suma actual: " + sumaTotal + ")");
        }

        return resultado;
    }
}