# P5 — Torre de Notificaciones (evaluador)

Material **solo para evaluadores** de la prueba técnica senior .NET. No compartir con aspirantes.

| Archivo | Para qué |
|---|---|
| `00-resumen-evaluador.md` | Resumen de una página para tener a mano durante la llamada: problema, cuentas, cascaritas, veredictos de PRs, implementación esperada |
| `01-diseno-prueba.md` | Diseño de la prueba para presentar |
| `02-guion-defensa.md` | Guion de la llamada de sustentación (30–45 min): preguntas, twist, cierre |
| `03-rubrica-y-puntuacion.md` | Rúbrica 0–3, checklists y hoja de puntuación |
| `solucion-referencia.md` | Explicación detallada, solución de referencia y análisis de los PRs |
| `04-correo-invitacion.md` | Correo de invitación (asunto + cuerpo en markdown + checklist) |
| `04-correo-invitacion.html` | Versión HTML del correo con estilos, lista para copiar y pegar en el cliente de correo |
| `prueba-tecnica.md` | Fuente del documento de la prueba |
| `prueba-tecnica.pdf` | PDF para adjuntar al correo (solo vive en el repo del evaluador; no va en `test`) |
| `herramientas/generar-pdf-prueba-tecnica.mjs` | Genera `evaluador/prueba-tecnica.pdf` desde `prueba-tecnica.md` (markdown → HTML con estilos → PDF con Edge/Chrome headless) |
| `05-validacion-simulacro.md` | Simulacro de resolución completa ("como Miguel"): qué se implementó, qué se verificó con Docker/BD y qué gaps quedaron |

## Repos

- **Aspirante (público):** https://github.com/jesuudev06/test — `main` + PRs abiertos **#1** (Kafka/CQRS) y **#2** (paralelismo).
- **Evaluador (privado):** este repositorio.

## Flujo rápido

1. Enviar el correo con `prueba-tecnica.pdf` adjunto.
2. Ventana de 5 días calendario; el aspirante entrega en repo público propio con `ENTREGA.md` en la raíz.
3. Recibida la entrega, el equipo la revisa y le cita un meet de 30–45 min usando `02-guion-defensa.md` y puntuando con `03-rubrica-y-puntuacion.md`.
