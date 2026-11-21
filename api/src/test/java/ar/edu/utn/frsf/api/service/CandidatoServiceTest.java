package ar.edu.utn.frsf.api.service;

import ar.edu.utn.frsf.api.dao.CandidatoDAO;
import ar.edu.utn.frsf.api.dto.CandidatoDTO;
import ar.edu.utn.frsf.api.exception.ReglaNegocioException;
import ar.edu.utn.frsf.api.model.Candidato;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CandidatoServiceTest {

    @Mock
    private CandidatoDAO candidatoDAO;

    @InjectMocks
    private CandidatoService candidatoService;

    @Test
    void crearCandidato_debeGuardarConEliminadoFalse() {
        CandidatoDTO dto = new CandidatoDTO();
        dto.setNroCandidato(20001);
        dto.setNombre("Lionel");
        dto.setApellido("Messi");
        dto.setTipoDocumento("DNI");
        dto.setNroDocumento("33000111");
        dto.setFechaNacimiento(LocalDate.of(1987, 6, 24));
        dto.setGenero("H");
        dto.setNacionalidad("Argentina");
        dto.setEmail("leo@ejemplo.com");
        dto.setEscolaridad("Secundaria Completa");
        dto.setClaveIngreso("ABC12345");

        when(candidatoDAO.save(any(Candidato.class))).thenAnswer(inv -> inv.getArgument(0));

        Candidato resultado = candidatoService.crear(dto);

        assertNotNull(resultado);
        assertEquals("Messi", resultado.getApellido());
        assertEquals(false, resultado.getEliminado());
        verify(candidatoDAO, times(1)).save(any(Candidato.class));
    }

    @Test
    void obtenerPorId_cuandoEstaEliminado_debeLanzarExcepcion() {
        Candidato eliminado = new Candidato();
        eliminado.setId(1L);
        eliminado.setEliminado(true);

        when(candidatoDAO.findById(1L)).thenReturn(Optional.of(eliminado));

        assertThrows(ReglaNegocioException.class, () -> candidatoService.obtenerPorId(1L));
    }

    @Test
    void eliminar_debeHacerBajaLogica() {
        Candidato activo = new Candidato();
        activo.setId(10L);
        activo.setEliminado(false);

        when(candidatoDAO.findById(10L)).thenReturn(Optional.of(activo));

        candidatoService.eliminar(10L);

        assertTrue(activo.getEliminado());
        verify(candidatoDAO, times(1)).save(activo);
    }

    @Test
    void importarCsv_debeCrearCandidatoYReportarErroresDeLineaInvalida() {
        String contenidoCsv =
                "nroCandidato;apellido;nombre;tipoDoc;nroDoc;fechaNac;genero;nacionalidad;email;escolaridad;eliminado\n" +
                        "30001;Esposito;Lali;DNI;36111222;1991-10-10;M;Argentina;lali@ejemplo.com;Terciario;false\n" +
                        "linea_rota_con_pocas_columnas";

        MockMultipartFile archivo = new MockMultipartFile(
                "file",
                "candidatos.csv",
                "text/csv",
                contenidoCsv.getBytes(StandardCharsets.UTF_8)
        );

        when(candidatoDAO.findByNroCandidato(30001)).thenReturn(Optional.empty());
        when(candidatoDAO.save(any(Candidato.class))).thenAnswer(inv -> inv.getArgument(0));

        Map<String, Object> resumen = candidatoService.importarCsv(archivo);

        assertEquals(1, resumen.get("creados"));
        assertEquals(0, resumen.get("actualizados"));
        assertEquals(0, resumen.get("eliminados"));

        @SuppressWarnings("unchecked")
        List<String> errores = (List<String>) resumen.get("errores");
        assertEquals(1, errores.size());
    }
}