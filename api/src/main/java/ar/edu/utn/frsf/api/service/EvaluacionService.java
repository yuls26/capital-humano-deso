package ar.edu.utn.frsf.api.service;

import ar.edu.utn.frsf.api.dao.*;
import ar.edu.utn.frsf.api.dto.CrearEvaluacionDTO;
import ar.edu.utn.frsf.api.dto.ResponderBloqueDTO;
import ar.edu.utn.frsf.api.exception.ReglaNegocioException;
import ar.edu.utn.frsf.api.model.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class EvaluacionService {

    private final EvaluacionDAO evaluacionDAO;
    private final CuestionarioDAO cuestionarioDAO;
    private final PuestoService puestoService;
    private final CandidatoService candidatoService;
    private final FactorDAO factorDAO;
    private final PreguntaDAO preguntaDAO;
    private final CalculoPuntajeStrategy calculoPuntajeStrategy;

    private static final String CARACTERES_CLAVE = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final int PREGUNTAS_POR_FACTOR = 2;
    private static final int PREGUNTAS_POR_BLOQUE = 3;

    @Transactional
    public Evaluacion crearEvaluacion(CrearEvaluacionDTO dto) {
        Puesto puesto = puestoService.obtenerPorId(dto.getPuestoId());

        // 1. Validar competencias y seleccionar aleatoriamente 2 preguntas por factor válido
        List<Pregunta> poolPreguntas = new ArrayList<>();
        List<String> competenciasSinFactoresValidos = new ArrayList<>();

        for (CaracteristicaPuesto carac : puesto.getCaracteristicas()) {
            Competencia comp = carac.getCompetencia();
            List<Factor> factores = factorDAO.findByCompetenciaIdAndActivoTrueOrderByNroOrdenAsc(comp.getId());

            List<Pregunta> preguntasCompetencia = new ArrayList<>();
            for (Factor f : factores) {
                List<Pregunta> preguntasFactor = new ArrayList<>(preguntaDAO.findByFactorIdAndActivoTrue(f.getId()));
                if (preguntasFactor.size() >= PREGUNTAS_POR_FACTOR) {
                    Collections.shuffle(preguntasFactor);
                    preguntasCompetencia.addAll(preguntasFactor.subList(0, PREGUNTAS_POR_FACTOR));
                }
            }

            if (preguntasCompetencia.isEmpty()) {
                competenciasSinFactoresValidos.add(comp.getNombre());
            } else {
                poolPreguntas.addAll(preguntasCompetencia);
            }
        }

        if (!competenciasSinFactoresValidos.isEmpty()) {
            throw new ReglaNegocioException(
                    "Las siguientes competencias no pueden evaluarse porque no poseen factores con al menos "
                            + PREGUNTAS_POR_FACTOR + " preguntas: "
                            + String.join(", ", competenciasSinFactoresValidos)
            );
        }

        if (poolPreguntas.isEmpty()) {
            throw new ReglaNegocioException("El puesto seleccionado no posee preguntas suficientes para generar la evaluación");
        }

        Evaluacion evaluacion = Evaluacion.builder()
                .puesto(puesto)
                .fechaCreacion(LocalDateTime.now())
                .build();

        Set<Long> candidatosUnicos = new LinkedHashSet<>(dto.getCandidatosIds());

        for (Long candidatoId : candidatosUnicos) {
            Candidato candidato = candidatoService.obtenerPorId(candidatoId);

            // Verificar que el candidato no tenga ya un cuestionario activo o en proceso
            List<EstadoCuestionario> activos = List.of(EstadoCuestionario.ACTIVO, EstadoCuestionario.EN_PROCESO);
            if (!cuestionarioDAO.findByCandidatoIdAndEstadoIn(candidatoId, activos).isEmpty()) {
                throw new ReglaNegocioException("El candidato " + candidato.getNombre() + " " + candidato.getApellido() + " ya tiene una evaluación activa o en proceso");
            }

            Cuestionario cuestionario = Cuestionario.builder()
                    .evaluacion(evaluacion)
                    .candidato(candidato)
                    .claveIngreso(generarClaveAleatoria())
                    .estado(EstadoCuestionario.ACTIVO)
                    .fechaCreacion(LocalDateTime.now())
                    .fechaCambioEstado(LocalDateTime.now())
                    .cantidadAccesos(0)
                    .build();

            // Mezclar preguntas aleatoriamente y dividir en bloques (wizard)
            List<Pregunta> preguntasMezcladas = new ArrayList<>(poolPreguntas);
            Collections.shuffle(preguntasMezcladas);

            int nroBloque = 1;
            for (int i = 0; i < preguntasMezcladas.size(); i += PREGUNTAS_POR_BLOQUE) {
                List<Pregunta> subLista = preguntasMezcladas.subList(
                        i, Math.min(i + PREGUNTAS_POR_BLOQUE, preguntasMezcladas.size())
                );

                BloqueCuestionario bloque = BloqueCuestionario.builder()
                        .cuestionario(cuestionario)
                        .numeroBloque(nroBloque++)
                        .respondido(false)
                        .build();

                int orden = 1;
                for (Pregunta p : subLista) {
                    PreguntaCuestionario pc = PreguntaCuestionario.builder()
                            .bloque(bloque)
                            .pregunta(p)
                            .ordenEnBloque(orden++)
                            .build();
                    bloque.getPreguntas().add(pc);
                }
                cuestionario.getBloques().add(bloque);
            }

            evaluacion.getCuestionarios().add(cuestionario);
        }

        return evaluacionDAO.save(evaluacion);
    }

    public Cuestionario obtenerCuestionario(Long cuestionarioId) {
        return cuestionarioDAO.findById(cuestionarioId)
                .orElseThrow(() -> new ReglaNegocioException("Cuestionario no encontrado"));
    }

    @Transactional
    public Cuestionario responderBloque(Long cuestionarioId, Integer numeroBloque, ResponderBloqueDTO dto) {
        Cuestionario cuestionario = obtenerCuestionario(cuestionarioId);

        if (cuestionario.getEstado() != EstadoCuestionario.ACTIVO
                && cuestionario.getEstado() != EstadoCuestionario.EN_PROCESO) {
            throw new ReglaNegocioException("El cuestionario ya no admite respuestas (estado: " + cuestionario.getEstado() + ")");
        }

        BloqueCuestionario bloque = cuestionario.getBloques().stream()
                .filter(b -> b.getNumeroBloque().equals(numeroBloque))
                .findFirst()
                .orElseThrow(() -> new ReglaNegocioException("Bloque número " + numeroBloque + " no encontrado"));

        Map<Long, PreguntaCuestionario> mapaPreguntasBloque = bloque.getPreguntas().stream()
                .collect(Collectors.toMap(PreguntaCuestionario::getId, pc -> pc));

        if (dto.getRespuestas().size() != mapaPreguntasBloque.size()) {
            throw new ReglaNegocioException("Debe responder todas las preguntas del bloque antes de avanzar");
        }

        for (ResponderBloqueDTO.RespuestaItemDTO rDto : dto.getRespuestas()) {
            PreguntaCuestionario pc = mapaPreguntasBloque.get(rDto.getPreguntaCuestionarioId());
            if (pc == null) {
                throw new ReglaNegocioException("La pregunta indicada no pertenece al bloque " + numeroBloque);
            }

            ItemOpcionRespuesta itemElegido = pc.getPregunta().getOpcionRespuesta().getItems().stream()
                    .filter(item -> item.getId().equals(rDto.getItemSeleccionadoId()))
                    .findFirst()
                    .orElseThrow(() -> new ReglaNegocioException("La opción seleccionada no es válida para esa pregunta"));

            pc.setItemSeleccionado(itemElegido);
        }

        bloque.setRespondido(true);

        if (cuestionario.getEstado() == EstadoCuestionario.ACTIVO) {
            cuestionario.setEstado(EstadoCuestionario.EN_PROCESO);
            cuestionario.setFechaInicio(LocalDateTime.now());
            cuestionario.setFechaCambioEstado(LocalDateTime.now());
        }

        boolean todosCompletos = cuestionario.getBloques().stream().allMatch(BloqueCuestionario::getRespondido);
        if (todosCompletos) {
            cuestionario.setEstado(EstadoCuestionario.COMPLETO);
            cuestionario.setFechaFin(LocalDateTime.now());
            cuestionario.setFechaCambioEstado(LocalDateTime.now());
            calculoPuntajeStrategy.calcularYAsignarPuntajes(cuestionario);
        }

        return cuestionarioDAO.save(cuestionario);
    }

    private String generarClaveAleatoria() {
        SecureRandom random = new SecureRandom();
        StringBuilder sb = new StringBuilder(8);
        for (int i = 0; i < 8; i++) {
            sb.append(CARACTERES_CLAVE.charAt(random.nextInt(CARACTERES_CLAVE.length())));
        }
        return sb.toString();
    }
}