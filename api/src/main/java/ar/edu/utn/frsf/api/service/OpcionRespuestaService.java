package ar.edu.utn.frsf.api.service;

import ar.edu.utn.frsf.api.dao.OpcionRespuestaDAO;
import ar.edu.utn.frsf.api.dao.PreguntaDAO;
import ar.edu.utn.frsf.api.dto.OpcionRespuestaDTO;
import ar.edu.utn.frsf.api.exception.ReglaNegocioException;
import ar.edu.utn.frsf.api.model.ItemOpcionRespuesta;
import ar.edu.utn.frsf.api.model.OpcionRespuesta;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class OpcionRespuestaService {

    private final OpcionRespuestaDAO opcionRespuestaDAO;
    private final PreguntaDAO preguntaDAO;
    private final AuditoriaService auditoriaService;

    public List<OpcionRespuesta> listarActivas() {
        return opcionRespuestaDAO.findByActivoTrue();
    }

    public List<OpcionRespuesta> buscar(String nombre) {
        return opcionRespuestaDAO.findByActivoTrue().stream()
                .filter(o -> nombre == null || nombre.isBlank()
                        || o.getNombre().toLowerCase().contains(nombre.trim().toLowerCase()))
                .toList();
    }

    public OpcionRespuesta obtenerPorId(Long id) {
        return opcionRespuestaDAO.findById(id)
                .filter(OpcionRespuesta::getActivo)
                .orElseThrow(() -> new ReglaNegocioException("Opción de respuesta no encontrada"));
    }

    @Transactional
    public OpcionRespuesta crear(OpcionRespuestaDTO dto) {
        if (opcionRespuestaDAO.existsByNombreIgnoreCaseAndActivoTrue(dto.getNombre().trim())) {
            throw new ReglaNegocioException("Ya existe una opción de respuesta con ese nombre");
        }

        validarOrdenesItems(dto.getItems());

        OpcionRespuesta opcion = OpcionRespuesta.builder()
                .nombre(dto.getNombre().trim())
                .descripcion(dto.getDescripcion().trim())
                .activo(true)
                .build();

        for (OpcionRespuestaDTO.ItemDTO itemDto : dto.getItems()) {
            ItemOpcionRespuesta item = ItemOpcionRespuesta.builder()
                    .ordenVisualizacion(itemDto.getOrdenVisualizacion())
                    .descripcion(itemDto.getDescripcion().trim())
                    .opcionRespuesta(opcion)
                    .build();
            opcion.getItems().add(item);
        }

        return opcionRespuestaDAO.save(opcion);
    }

    @Transactional
    public OpcionRespuesta modificar(Long id, OpcionRespuestaDTO dto) {
        OpcionRespuesta opcion = obtenerPorId(id);

        if (preguntaDAO.existsByOpcionRespuestaIdAndActivoTrue(id)) {
            throw new ReglaNegocioException("No se puede modificar la opción de respuesta porque está asociada a preguntas activas");
        }

        if (!opcion.getNombre().equalsIgnoreCase(dto.getNombre().trim())
                && opcionRespuestaDAO.existsByNombreIgnoreCaseAndActivoTrue(dto.getNombre().trim())) {
            throw new ReglaNegocioException("Ya existe otra opción de respuesta con ese nombre");
        }

        validarOrdenesItems(dto.getItems());

        opcion.setNombre(dto.getNombre().trim());
        opcion.setDescripcion(dto.getDescripcion().trim());
        opcion.getItems().clear();

        for (OpcionRespuestaDTO.ItemDTO itemDto : dto.getItems()) {
            ItemOpcionRespuesta item = ItemOpcionRespuesta.builder()
                    .ordenVisualizacion(itemDto.getOrdenVisualizacion())
                    .descripcion(itemDto.getDescripcion().trim())
                    .opcionRespuesta(opcion)
                    .build();
            opcion.getItems().add(item);
        }

        return opcionRespuestaDAO.save(opcion);
    }

    @Transactional
    public void eliminar(Long id, String usuarioResponsable) {
        OpcionRespuesta opcion = obtenerPorId(id);

        if (preguntaDAO.existsByOpcionRespuestaIdAndActivoTrue(id)) {
            throw new ReglaNegocioException("No se puede eliminar la opción de respuesta porque está siendo utilizada por una o más preguntas activas");
        }

        opcion.setActivo(false);
        opcionRespuestaDAO.save(opcion);
        auditoriaService.registrarBajaLogica("OpcionRespuesta", id, usuarioResponsable);
    }

    private void validarOrdenesItems(List<OpcionRespuestaDTO.ItemDTO> items) {
        Set<Integer> ordenes = new HashSet<>();
        Set<String> descripciones = new HashSet<>();

        for (OpcionRespuestaDTO.ItemDTO item : items) {
            if (item.getOrdenVisualizacion() <= 0) {
                throw new ReglaNegocioException("El orden de visualización debe ser mayor a 0");
            }
            if (!ordenes.add(item.getOrdenVisualizacion())) {
                throw new ReglaNegocioException("No puede haber dos ítems con el mismo orden de visualización");
            }
            if (!descripciones.add(item.getDescripcion().trim().toLowerCase())) {
                throw new ReglaNegocioException("La descripción '" + item.getDescripcion().trim() + "' está repetida en la opción de respuesta");
            }
        }

        // Validar que los órdenes sean consecutivos (1, 2, ..., N)
        for (int i = 1; i <= items.size(); i++) {
            if (!ordenes.contains(i)) {
                throw new ReglaNegocioException("El orden de visualización de los ítems debe ser consecutivo comenzando desde 1");
            }
        }
    }
}