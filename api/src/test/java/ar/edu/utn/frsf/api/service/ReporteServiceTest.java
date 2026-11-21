package ar.edu.utn.frsf.api.service;

import ar.edu.utn.frsf.api.dao.CuestionarioDAO;
import ar.edu.utn.frsf.api.dao.RegistroAuditoriaDAO;
import ar.edu.utn.frsf.api.model.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ReporteServiceTest {

    @Mock
    private CuestionarioDAO cuestionarioDAO;

    @Mock
    private PuestoService puestoService;

    @Mock
    private RegistroAuditoriaDAO registroAuditoriaDAO;

    @InjectMocks
    private ReporteService reporteService;

    @Test
    @SuppressWarnings("unchecked")
    void generarOrdenMerito_debeExcluirCandidatosEliminadosYOrdenarDescendente() {
        Puesto puesto = new Puesto();
        puesto.setId(1L);
        puesto.setCodigo("DEV-SR");
        puesto.setNombre("Desarrollador Fullstack");
        puesto.setEmpresa("TechCorp");
        puesto.setCaracteristicas(new ArrayList<>());

        Candidato activo1 = new Candidato();
        activo1.setNroCandidato(101);
        activo1.setApellido("Messi");
        activo1.setNombre("Lionel");
        activo1.setEliminado(false);

        Candidato activo2 = new Candidato();
        activo2.setNroCandidato(102);
        activo2.setApellido("Esposito");
        activo2.setNombre("Lali");
        activo2.setEliminado(false);

        Candidato eliminado = new Candidato();
        eliminado.setNroCandidato(103);
        eliminado.setApellido("Borrado");
        eliminado.setNombre("Test");
        eliminado.setEliminado(true);

        Cuestionario c1 = new Cuestionario();
        c1.setId(1L);
        c1.setCandidato(activo1);
        c1.setPuntajeTotalObtenido(7.5);
        c1.setResultadosCompetencia(new ArrayList<>());

        Cuestionario c2 = new Cuestionario();
        c2.setId(2L);
        c2.setCandidato(activo2);
        c2.setPuntajeTotalObtenido(9.5);
        c2.setResultadosCompetencia(new ArrayList<>());

        Cuestionario c3 = new Cuestionario();
        c3.setId(3L);
        c3.setCandidato(eliminado);
        c3.setPuntajeTotalObtenido(10.0);
        c3.setResultadosCompetencia(new ArrayList<>());

        when(puestoService.obtenerPorId(1L)).thenReturn(puesto);
        when(cuestionarioDAO.findByEvaluacionPuestoIdAndEstado(1L, EstadoCuestionario.COMPLETO))
                .thenReturn(List.of(c1, c2, c3));

        Map<String, Object> reporte = reporteService.generarOrdenMerito(1L);

        assertEquals(2, reporte.get("totalEvaluadosCompletos"));

        List<?> ranking = (List<?>) reporte.get("ranking");
        assertEquals(2, ranking.size());
        assertEquals("Esposito, Lali", ((Map<?, ?>) ranking.get(0)).get("candidato"));
        assertEquals("Messi, Lionel", ((Map<?, ?>) ranking.get(1)).get("candidato"));
    }
}