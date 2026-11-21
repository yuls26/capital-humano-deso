package ar.edu.utn.frsf.api.service;

import ar.edu.utn.frsf.api.dao.OpcionRespuestaDAO;
import ar.edu.utn.frsf.api.dao.PreguntaDAO;
import ar.edu.utn.frsf.api.dto.OpcionRespuestaDTO;
import ar.edu.utn.frsf.api.exception.ReglaNegocioException;
import ar.edu.utn.frsf.api.model.OpcionRespuesta;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OpcionRespuestaServiceTest {

    @Mock
    private OpcionRespuestaDAO opcionRespuestaDAO;

    @Mock
    private PreguntaDAO preguntaDAO;

    @Mock
    private AuditoriaService auditoriaService;

    @InjectMocks
    private OpcionRespuestaService opcionRespuestaService;

    @Test
    void crear_cuandoNombreYaExisteActivo_debeLanzarExcepcion() {
        OpcionRespuestaDTO dto = new OpcionRespuestaDTO();
        dto.setNombre("Frecuencia");
        dto.setDescripcion("Escala");
        dto.setItems(List.of());

        when(opcionRespuestaDAO.existsByNombreIgnoreCaseAndActivoTrue("Frecuencia")).thenReturn(true);

        assertThrows(ReglaNegocioException.class, () -> opcionRespuestaService.crear(dto));
        verify(opcionRespuestaDAO, never()).save(any());
    }

    @Test
    void crear_cuandoOrdenNoEsConsecutivo_debeLanzarExcepcion() {
        OpcionRespuestaDTO.ItemDTO item1 = new OpcionRespuestaDTO.ItemDTO();
        item1.setOrdenVisualizacion(1);
        item1.setDescripcion("Nunca");

        OpcionRespuestaDTO.ItemDTO item2 = new OpcionRespuestaDTO.ItemDTO();
        item2.setOrdenVisualizacion(3); // Falta el 2
        item2.setDescripcion("Siempre");

        OpcionRespuestaDTO dto = new OpcionRespuestaDTO();
        dto.setNombre("Escala Rota");
        dto.setDescripcion("Prueba");
        dto.setItems(List.of(item1, item2));

        when(opcionRespuestaDAO.existsByNombreIgnoreCaseAndActivoTrue("Escala Rota")).thenReturn(false);

        assertThrows(ReglaNegocioException.class, () -> opcionRespuestaService.crear(dto));
    }

    @Test
    void eliminar_cuandoEstaAsociadaAPreguntaActiva_debeLanzarExcepcion() {
        OpcionRespuesta opcion = OpcionRespuesta.builder()
                .id(5L)
                .nombre("Frecuencia")
                .activo(true)
                .build();

        when(opcionRespuestaDAO.findById(5L)).thenReturn(Optional.of(opcion));
        when(preguntaDAO.existsByOpcionRespuestaIdAndActivoTrue(5L)).thenReturn(true);

        assertThrows(ReglaNegocioException.class, () -> opcionRespuestaService.eliminar(5L, "ADMIN"));
        verify(auditoriaService, never()).registrarBajaLogica(any(), any(), any());
    }

    @Test
    void eliminar_cuandoNoTienePreguntasActivas_debeHacerBajaLogicaYAuditar() {
        OpcionRespuesta opcion = OpcionRespuesta.builder()
                .id(5L)
                .nombre("Frecuencia")
                .activo(true)
                .build();

        when(opcionRespuestaDAO.findById(5L)).thenReturn(Optional.of(opcion));
        when(preguntaDAO.existsByOpcionRespuestaIdAndActivoTrue(5L)).thenReturn(false);

        opcionRespuestaService.eliminar(5L, "ADMIN");

        assertFalse(opcion.getActivo());
        verify(opcionRespuestaDAO, times(1)).save(opcion);
        verify(auditoriaService, times(1)).registrarBajaLogica("OpcionRespuesta", 5L, "ADMIN");
    }
}