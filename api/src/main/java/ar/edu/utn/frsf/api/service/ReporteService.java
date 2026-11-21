package ar.edu.utn.frsf.api.service;

import ar.edu.utn.frsf.api.dao.CuestionarioDAO;
import ar.edu.utn.frsf.api.dao.RegistroAuditoriaDAO;
import ar.edu.utn.frsf.api.model.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReporteService {

    private final CuestionarioDAO cuestionarioDAO;
    private final PuestoService puestoService;
    private final RegistroAuditoriaDAO registroAuditoriaDAO;

    public Map<String, Object> generarOrdenMerito(Long puestoId) {
        Puesto puesto = puestoService.obtenerPorId(puestoId);
        List<Cuestionario> completados = cuestionarioDAO
                .findByEvaluacionPuestoIdAndEstado(puestoId, EstadoCuestionario.COMPLETO);

        Map<Long, Double> requeridosPorCompetencia = puesto.getCaracteristicas().stream()
                .collect(Collectors.toMap(
                        c -> c.getCompetencia().getId(),
                        CaracteristicaPuesto::getPonderacionRequerida
                ));

        List<Object> ranking = completados.stream()
                .filter(c -> c.getCandidato() != null && !Boolean.TRUE.equals(c.getCandidato().getEliminado()))
                .sorted(Comparator.comparing(
                        Cuestionario::getPuntajeTotalObtenido,
                        Comparator.nullsLast(Comparator.reverseOrder())
                ))
                .map(c -> {
                    boolean cumplePerfil = true;
                    List<Object> detalleCompetencias = new ArrayList<>();

                    for (ResultadoCompetencia rc : c.getResultadosCompetencia()) {
                        double requerido = requeridosPorCompetencia.getOrDefault(rc.getCompetencia().getId(), 0.0);
                        boolean superaMinimo = rc.getPuntajeObtenido() >= requerido;
                        if (!superaMinimo) {
                            cumplePerfil = false;
                        }

                        Map<String, Object> compMap = new LinkedHashMap<>();
                        compMap.put("competencia", rc.getCompetencia().getNombre());
                        compMap.put("puntajeObtenido", rc.getPuntajeObtenido());
                        compMap.put("puntajeRequerido", requerido);
                        compMap.put("cumple", superaMinimo);
                        detalleCompetencias.add(compMap);
                    }

                    Map<String, Object> fila = new LinkedHashMap<>();
                    fila.put("cuestionarioId", c.getId());
                    fila.put("nroCandidato", c.getCandidato().getNroCandidato());
                    fila.put("candidato", c.getCandidato().getApellido() + ", " + c.getCandidato().getNombre());
                    fila.put("documento", c.getCandidato().getTipoDocumento() + " " + c.getCandidato().getNroDocumento());
                    fila.put("puntajeTotal", c.getPuntajeTotalObtenido());
                    fila.put("cumplePerfil", cumplePerfil);
                    fila.put("fechaFinalizacion", c.getFechaFin());
                    fila.put("detalleCompetencias", detalleCompetencias);
                    return (Object) fila;
                })
                .collect(Collectors.toList());

        Map<String, Object> reporte = new LinkedHashMap<>();
        reporte.put("puestoCodigo", puesto.getCodigo());
        reporte.put("puestoNombre", puesto.getNombre());
        reporte.put("empresa", puesto.getEmpresa());
        reporte.put("totalEvaluadosCompletos", ranking.size());
        reporte.put("ranking", ranking);
        return reporte;
    }

    public List<Object> listarSeguimientoCuestionarios() {
        return cuestionarioDAO.findAll().stream()
                .filter(c -> c.getCandidato() != null && !Boolean.TRUE.equals(c.getCandidato().getEliminado()))
                .map(c -> {
                    Map<String, Object> item = new LinkedHashMap<>();
                    item.put("cuestionarioId", c.getId());
                    item.put("puesto", c.getEvaluacion().getPuesto().getNombre());
                    item.put("candidato", c.getCandidato().getApellido() + ", " + c.getCandidato().getNombre());
                    item.put("claveIngreso", c.getClaveIngreso());
                    item.put("estado", c.getEstado());
                    item.put("cantidadAccesos", c.getCantidadAccesos());
                    item.put("ultimoIngreso", c.getUltimoIngreso());
                    item.put("fechaCambioEstado", c.getFechaCambioEstado());
                    item.put("puntajeTotalObtenido", c.getPuntajeTotalObtenido());
                    return (Object) item;
                }).collect(Collectors.toList());
    }

    public List<RegistroAuditoria> listarAuditoriaBajas() {
        return registroAuditoriaDAO.findAll();
    }
}