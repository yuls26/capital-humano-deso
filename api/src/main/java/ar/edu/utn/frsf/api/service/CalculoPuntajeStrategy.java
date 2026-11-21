package ar.edu.utn.frsf.api.service;

import ar.edu.utn.frsf.api.model.Cuestionario;

public interface CalculoPuntajeStrategy {
    void calcularYAsignarPuntajes(Cuestionario cuestionario);
}