# Capit@l Humano — Sistema de Gestión de Recursos Humanos

Trabajo Práctico Integrador para la cátedra **Diseño de Sistemas (DESO)** — UTN Facultad Regional Santa Fe.

Aplicación web full-stack para la gestión de procesos de evaluación de candidatos por competencias, administración de datos maestros, generación de cuestionarios y emisión de reportes de orden de mérito.

---

## Tecnologías Utilizadas

* **Backend (`/api`):** Java, Spring Boot, Spring Data JPA / Hibernate, Lombok, Maven, JUnit 5 y Mockito.
* **Frontend (`/frontend`):** Next.js (App Router), React, TypeScript, Tailwind CSS y Lucide Icons.

---

## Funcionalidades Principales

* **Datos Maestros:** ABM con baja lógica y auditoría de Competencias, Factores asociados, Opciones de Respuesta (con validación de nombres activos y órdenes consecutivos), Preguntas y Puestos.
* **Gestión de Candidatos:** Alta manual, consulta, baja lógica e importación masiva mediante archivos `.csv` con reporte de errores por línea.
* **Evaluaciones y Cuestionarios:** Generación de evaluaciones por puesto y resolución de cuestionarios mediante un asistente paso a paso con bloques y barra de progreso.
* **Reportes:** Generación del **Orden de Mérito** por puesto, ordenando candidatos de mayor a menor puntaje y excluyendo automáticamente registros dados de baja lógica.

---

## Estructura del Proyecto

```text
tp-desarrollo/
├── api/          # Backend REST API (Spring Boot)
├── frontend/     # Interfaz Web (Next.js)
├── database/     # Scripts y recursos de base de datos
└── diagramas/    # Diagramas de diseño del sistema
```

---

## Patrones de Diseño Aplicados

| Patrón | Categoría | Ubicación en el proyecto | Propósito |
| :--- | :--- | :--- | :--- |
| **DAO / Repository** | Arquitectónico / Persistencia | Paquete `dao` (`CandidatoDAO`, `OpcionRespuestaDAO`, `CuestionarioDAO`, `RegistroAuditoriaDAO`) | Desacopla la lógica de negocio del acceso a la base de datos mediante interfaces de Spring Data JPA y facilita el *mocking* en tests unitarios. |
| **Builder** | Creacional (GoF) | Paquete `model` (`@Builder` de Lombok) y `service` | Permite construir entidades complejas paso a paso de forma legible sin constructores telescópicos. |
| **DTO (Data Transfer Object)** | Estructural / Integración | Paquete `dto` (`CandidatoDTO`, `OpcionRespuestaDTO`, etc.) | Separa el contrato JSON de la API REST de las entidades JPA, evitando exponer campos internos o relaciones cíclicas. |
| **Service Layer / Facade** | Estructural (GoF) | Paquete `service` (`CandidatoService`, `OpcionRespuestaService`, `ReporteService`, `AuditoriaService`) | Centraliza operaciones complejas que coordinan múltiples DAOs, validaciones de negocio y auditoría detrás de una interfaz simple para los controladores. |

*(Adicionalmente, el contenedor de Spring gestiona los componentes `@Service` y `@Repository` mediante **Singleton** e **Inyección de Dependencias**.)*

---

## Cómo Ejecutar el Proyecto

### 1. Backend (Spring Boot)
Desde una terminal en la carpeta `api`:
```bash
cd api
.\mvnw spring-boot:run
```
La API quedará disponible en `http://localhost:8080`.

### 2. Frontend (Next.js)
Desde otra terminal en la carpeta `frontend`:
```bash
cd frontend
npm install
npm run dev
```
La aplicación web quedará disponible en `http://localhost:3000`.

---

## Ejecución de Tests Unitarios

El proyecto cuenta con una suite de **10 tests automatizados** (JUnit 5 + Mockito) que validan el contexto y las reglas de negocio clave sin depender de la base de datos:

* `CandidatoServiceTest`: alta, baja lógica, rechazo de registros eliminados e importación CSV con manejo de errores.
* `OpcionRespuestaServiceTest`: validación de nombres duplicados activos, órdenes consecutivos, restricción de baja con preguntas activas y auditoría.
* `ReporteServiceTest`: generación del Orden de Mérito excluyendo candidatos eliminados y ordenando descendentemente por puntaje.
* `ApiApplicationTests`: verificación de carga del contexto de Spring Boot.

Para ejecutarlos:
```bash
cd api
.\mvnw test
```