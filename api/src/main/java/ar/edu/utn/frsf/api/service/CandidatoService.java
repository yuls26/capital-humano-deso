package ar.edu.utn.frsf.api.service;

import ar.edu.utn.frsf.api.dao.CandidatoDAO;
import ar.edu.utn.frsf.api.dto.CandidatoDTO;
import ar.edu.utn.frsf.api.exception.ReglaNegocioException;
import ar.edu.utn.frsf.api.model.Candidato;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.*;

@Service
@RequiredArgsConstructor
public class CandidatoService {

    private final CandidatoDAO candidatoDAO;

    public List<Candidato> listarActivos() {
        return candidatoDAO.findByEliminadoFalse();
    }

    public Candidato obtenerPorId(Long id) {
        return candidatoDAO.findById(id)
                .filter(c -> !c.getEliminado())
                .orElseThrow(() -> new ReglaNegocioException("Candidato no encontrado"));
    }

    @Transactional
    public Map<String, Object> importarCsv(MultipartFile archivo) {
        if (archivo == null || archivo.isEmpty()) {
            throw new ReglaNegocioException("Debe seleccionar un archivo CSV válido");
        }

        int creados = 0;
        int actualizados = 0;
        int eliminados = 0;
        List<String> errores = new ArrayList<>();

        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(archivo.getInputStream(), StandardCharsets.UTF_8))) {

            String linea;
            int nroLinea = 0;

            while ((linea = reader.readLine()) != null) {
                nroLinea++;
                if (linea.isBlank()) continue;

                String separador = linea.contains(";") ? ";" : ",";
                String[] cols = linea.split(separador, -1);

                // Saltar fila de encabezado si existe
                String primerCampo = cols[0].trim().replaceAll("[\\s_]+", "").toLowerCase();
                if (nroLinea == 1 && (primerCampo.equals("nrocandidato") || primerCampo.equals("numerocandidato"))) {
                    continue;
                }

                if (cols.length < 10) {
                    errores.add("Línea " + nroLinea + ": cantidad de columnas insuficiente (se esperan al menos 10)");
                    continue;
                }

                try {
                    Integer nroCandidato = Integer.parseInt(cols[0].trim());
                    String apellido = cols[1].trim();
                    String nombre = cols[2].trim();
                    String tipoDoc = cols[3].trim().toUpperCase();
                    String nroDoc = cols[4].trim();
                    LocalDate fechaNac = LocalDate.parse(cols[5].trim()); // Formato YYYY-MM-DD
                    String genero = cols[6].trim().toUpperCase();
                    String nacionalidad = cols[7].trim();
                    String email = cols[8].trim();
                    String escolaridad = cols[9].trim();

                    boolean eliminado = false;
                    if (cols.length >= 11 && !cols[10].trim().isEmpty()) {
                        String valEliminado = cols[10].trim().toLowerCase();
                        if (valEliminado.equals("true") || valEliminado.equals("false")) {
                            eliminado = Boolean.parseBoolean(valEliminado);
                        } else {
                            throw new IllegalArgumentException("Valor inválido para Eliminado: " + cols[10].trim());
                        }
                    }

                    Optional<Candidato> existente = candidatoDAO.findByNroCandidato(nroCandidato);
                    if (existente.isPresent()) {
                        Candidato c = existente.get();
                        boolean eraEliminado = Boolean.TRUE.equals(c.getEliminado());
                        c.setApellido(apellido);
                        c.setNombre(nombre);
                        c.setTipoDocumento(tipoDoc);
                        c.setNroDocumento(nroDoc);
                        c.setFechaNacimiento(fechaNac);
                        c.setGenero(genero);
                        c.setNacionalidad(nacionalidad);
                        c.setEmail(email);
                        c.setEscolaridad(escolaridad);
                        c.setEliminado(eliminado);
                        candidatoDAO.save(c);
                        actualizados++;
                        if (eliminado && !eraEliminado) {
                            eliminados++;
                        }
                    } else {
                        // Genera clave de 8 caracteres alfanuméricos en mayúsculas
                        String claveAutomatica = UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase();

                        Candidato nuevo = Candidato.builder()
                                .nroCandidato(nroCandidato)
                                .apellido(apellido)
                                .nombre(nombre)
                                .tipoDocumento(tipoDoc)
                                .nroDocumento(nroDoc)
                                .fechaNacimiento(fechaNac)
                                .genero(genero)
                                .nacionalidad(nacionalidad)
                                .email(email)
                                .escolaridad(escolaridad)
                                .claveIngreso(claveAutomatica)
                                .eliminado(eliminado)
                                .build();
                        candidatoDAO.save(nuevo);
                        creados++;
                        if (eliminado) {
                            eliminados++;
                        }
                    }
                } catch (Exception e) {
                    errores.add("Línea " + nroLinea + ": formato de dato inválido (" + e.getMessage() + ")");
                }
            }
        } catch (Exception e) {
            throw new ReglaNegocioException("Error al procesar el archivo CSV: " + e.getMessage());
        }

        Map<String, Object> resumen = new HashMap<>();
        resumen.put("creados", creados);
        resumen.put("actualizados", actualizados);
        resumen.put("eliminados", eliminados);
        resumen.put("errores", errores);
        return resumen;
    }

    public Candidato crear(CandidatoDTO dto) {
        Candidato candidato = new Candidato();
        candidato.setNroCandidato(dto.getNroCandidato());
        candidato.setNombre(dto.getNombre());
        candidato.setApellido(dto.getApellido());
        candidato.setTipoDocumento(dto.getTipoDocumento());
        candidato.setNroDocumento(dto.getNroDocumento());
        candidato.setFechaNacimiento(dto.getFechaNacimiento());
        candidato.setGenero(dto.getGenero());
        candidato.setNacionalidad(dto.getNacionalidad());
        candidato.setEmail(dto.getEmail());
        candidato.setEscolaridad(dto.getEscolaridad());
        candidato.setClaveIngreso(dto.getClaveIngreso());
        candidato.setEliminado(false);

        return candidatoDAO.save(candidato);
    }

    @Transactional
    public Candidato actualizar(Long id, CandidatoDTO dto) {
        Candidato candidato = obtenerPorId(id);
        candidato.setNroCandidato(dto.getNroCandidato());
        candidato.setNombre(dto.getNombre());
        candidato.setApellido(dto.getApellido());
        candidato.setTipoDocumento(dto.getTipoDocumento());
        candidato.setNroDocumento(dto.getNroDocumento());
        candidato.setFechaNacimiento(dto.getFechaNacimiento());
        candidato.setGenero(dto.getGenero());
        candidato.setNacionalidad(dto.getNacionalidad());
        candidato.setEmail(dto.getEmail());
        candidato.setEscolaridad(dto.getEscolaridad());
        if (dto.getClaveIngreso() != null && !dto.getClaveIngreso().isBlank()) {
            candidato.setClaveIngreso(dto.getClaveIngreso());
        }
        return candidatoDAO.save(candidato);
    }

    @Transactional
    public void eliminar(Long id) {
        Candidato candidato = obtenerPorId(id);
        candidato.setEliminado(true);
        candidatoDAO.save(candidato);
    }
}