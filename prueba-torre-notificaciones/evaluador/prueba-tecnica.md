# Prueba técnica — Torre de Notificaciones

**Cargo:** Ingeniero(a) Senior .NET · **Empresa:** Interrapidísimo

## 1. El caso

"Torre de Notificaciones" es un servicio que expone un endpoint para enviar
mensajes de WhatsApp y los procesa en segundo plano:

- Una API .NET recibe los mensajes y los guarda en una tabla de cola
  (`ColaMensajes`, MySQL).
- Un worker con Quartz.NET se ejecuta cada cierto tiempo, toma los mensajes
  pendientes y los envía a la API de Meta (simulada en el proyecto; no se
  envían mensajes reales).
- Todo se ejecuta con Docker Compose (`api`, `worker`, `db`).

El equipo que construyó el sistema ya no está. Los clientes reportan demoras
y mensajes duplicados, y Operación nos pidió revisar el sistema. Dada la
urgencia por cumplir el acuerdo de servicio (SLA) pactado con los clientes,
se solicitó apoyo a dos desarrolladores internos de la compañía, quienes
dejaron sus propuestas de implementación en dos Pull Requests abiertos
(#1 y #2).

Puedes usar las herramientas de IA que prefieras.

## 2. Qué hay en el repositorio

- `README.md`: descripción del proyecto, estructura y cómo ejecutarlo.
- `src/`: código .NET 8 (API, worker, librería compartida y pruebas).
- `contexto/`: métricas de operación, acuerdo de servicio, contrato del
  proveedor, reportes de soporte, bitácora y un memo interno.
- Pull Requests #1 y #2: propuestas de dos desarrolladores internos
  (pestaña "Pull requests" del repositorio).
- `ENTREGA.md`: plantilla que debes completar y dejar en la raíz de tu
  repositorio.

## 3. Qué debes hacer

### 3.1. Diagnóstico (en `ENTREGA.md`)

¿Qué está pasando? Sustenta con datos del contexto y del código (números,
consultas, comportamiento del worker). ¿Cuál es la causa raíz?

### 3.2. Veredicto de los PRs (en `ENTREGA.md`)

Para cada uno (#1 y #2), indica si lo aprobarías, pedirías cambios o lo
rechazarías, con hallazgos concretos (impacto y severidad): qué retomarías y
qué descartarías.

### 3.3. Implementación (en tu repositorio)

Clona el repositorio que te entregamos y, en una rama con tu nombre,
implementa los ajustes que consideres prioritarios para resolver el
problema. Puedes agregar migraciones, índices, configuración, pruebas y lo
que necesites. Ejecuta las pruebas del proyecto. Prioriza. Si consideras que
hay que rehacerlo por completo, susténtalo; ten en cuenta que la solución es
urgente.

### 3.4. Cierre (en `ENTREGA.md`)

- Tus supuestos, decisiones, pendientes y preguntas abiertas.
- Qué dejarías para después y por qué.
- Si utilizaste IA: cuéntanos muy brevemente cuál usaste y cómo fue tu
  forma de trabajar con la IA para resolver esta prueba técnica.

## 4. Tiempo y entrega

- Ventana de 5 días calendario. Fecha límite: lunes 4 de enero de 2027,
  11:59 p.m. (hora Colombia).
- Sube tu solución a tu cuenta de Git como repositorio público (puedes hacer
  fork del repositorio de la prueba o crear uno nuevo), en una rama con tu
  nombre, con tus commits y `ENTREGA.md` en la raíz. No se aceptan archivos
  zip. Responde el correo con el enlace.

## 5. Después de la entrega

Una vez recibida tu implementación, el equipo la revisará y te citaremos a un
meet de 30–45 minutos para que sustentes tu diagnóstico, tu implementación y
tus veredictos sobre los PRs.

## 6. Preguntas

Si algún detalle del proyecto no está definido, puedes asumirlo y documentarlo
en `ENTREGA.md`.

## 7. Qué evaluamos

- Diagnóstico basado en evidencia.
- Priorización y proporcionalidad (costo, tiempo, mantenibilidad).
- Veredicto de los PRs.
- Calidad de la implementación y su verificación.
- Claridad al sustentar tus decisiones.
