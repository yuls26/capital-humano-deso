package ar.edu.utn.frsf.api.service;

import ar.edu.utn.frsf.api.model.*;
import org.springframework.stereotype.Component;

import java.util.*;

@Component
public class CalculoPuntajePonderadoStrategy implements CalculoPuntajeStrategy {

    @Override
    public void calcularYAsignarPuntajes(Cuestionario cuestionario) {
        Map<Competencia, List<Double>> puntajesPorCompetencia = new LinkedHashMap<>();

        for (BloqueCuestionario bloque : cuestionario.getBloques()) {
            for (PreguntaCuestionario pc : bloque.getPreguntas()) {
                if (pc.getItemSeleccionado() == null) continue;

                Pregunta pregunta = pc.getPregunta();
                Competencia competencia = pregunta.getFactor().getCompetencia();

                double valorRespuesta = pregunta.getPonderaciones().stream()
                        .filter(p -> p.getItemOpcion().getId().equals(pc.getItemSeleccionado().getId()))
                        .mapToDouble(PonderacionOpcion::getPonderacion)
                        .findFirst()
                        .orElse(0.0);

                puntajesPorCompetencia
                        .computeIfAbsent(competencia, k -> new ArrayList<>())
                        .add(valorRespuesta);
            }
        }

        cuestionario.getResultadosCompetencia().clear();
        double sumaPromedios = 0.0;

        for (Map.Entry<Competencia, List<Double>> entry : puntajesPorCompetencia.entrySet()) {
            double promedioCompetencia = entry.getValue().stream()
                    .mapToDouble(Double::doubleValue)
                    .average()
                    .orElse(0.0);

            promedioCompetencia = Math.round(promedioCompetencia * 100.0) / 100.0;
            sumaPromedios += promedioCompetencia;

            ResultadoCompetencia resultado = ResultadoCompetencia.builder()
                    .cuestionario(cuestionario)
                    .competencia(entry.getKey())
                    .puntajeObtenido(promedioCompetencia)
                    .build();

            cuestionario.getResultadosCompetencia().add(resultado);
        }

        double puntajeTotal = puntajesPorCompetencia.isEmpty()
                ? 0.0
                : Math.round((sumaPromedios / puntajesPorCompetencia.size()) * 100.0) / 100.0;

        cuestionario.setPuntajeTotalObtenido(puntajeTotal);
    }
}