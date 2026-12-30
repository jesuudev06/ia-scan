# Contexto del proyecto — Pruebas técnicas senior .NET

**Actualizado:** 29-dic-2026
**Repo:** https://github.com/jesuudev06/ia-scan (rama `main`)

## 1. Origen y objetivo

- Contexto: Interrapidísimo. Se necesita una **prueba técnica para aspirantes externos a un rol senior .NET / C#**, para presentar al día siguiente a las 5:00 p.m.
- Problema a resolver: hoy los aspirantes usan IA para casi todo y muchos **no aplican criterio técnico**: no revisan bien lo que se pide, hacen "por hacer", no analizan, no verifican y no pueden defender lo que entregan.
- **No se busca prohibir ni detectar el uso de IA.** La IA está permitida (incluso se dice explícitamente al aspirante). Lo que se evalúa es **qué hace el candidato con el output de la IA**: si analiza, contrasta contra la evidencia, decide, documenta y lo puede defender.
- Restricción clave: la prueba debe ser **en tiempo real por videollamada, máximo 30–45 minutos**. Sin tarea previa.

## 2. Decisiones de diseño (transversales)

- **Todo en vivo:** la IA puede producir el borrador, pero no puede sentarse en la llamada a defenderlo ni a responder repreguntas.
- **IA permitida y anunciada:** "Puedes usar la IA que quieras; me interesa cómo la usas."
- **No se avisa que hay trampas o contradicciones.** El caso debe ser realista; preguntar, aclarar y declarar supuestos es comportamiento senior esperado.
- **Da igual si la IA señala la trampa:** se puntúa qué hizo el candidato con ella (la trajo a la conversación, la decidió y la documentó → suma; la ignoró o reenvió la pregunta cruda sin decidir → no).
- **Núcleo de toda la evaluación:** defensa en vivo + preguntas "¿y si…?" (twist/cambio de contexto) + auditoría crítica de output de IA.
- **No se usan** detectores de IA, prohibiciones, trivia de C#, ni take-home sin defensa.
- **Rúbrica común:** 5 dimensiones × 0–3 = 15 puntos + gates eliminatorios. Gates OK + ≥11 = contratar; 8–10 = duda; <8 o gate fallido = no continuar.
- **Piloto recomendado** con 2–3 colegas internos (senior y mid) para calibrar tiempos y anclas antes de aplicar a candidatos.

## 3. Propuestas

### P1 · Revisión de caso en vivo — MATERIALIZADA en `prueba-senior-dotnet/`

- **Mecánica:** se comparte una hoja de una página (ticket + logs + PR #482 propuesto por un compañero con apoyo de IA + restricciones). El aspirante analiza en voz alta, puede usar IA, defiende y enfrenta un twist. El entrevistador no da pistas.
- **Duración:** 40 min (versión 30): encuadre 3 / análisis 15 / defensa 17 / twist 4 / cierre 1.
- **Caso:** "Eventos de estado de guías" (Interrapidísimo). 3 fuentes (transportador, escáner, app), ~200 eventos/día, pico 40/min, reintentos hasta 5 veces, reenvíos hasta 24 h después, tabla sin índice único.
- **Evidencia en logs:** `evt-9f3a` recibido dos veces (notificaciones duplicadas); `evt-1c07` ENTREGADO sec 5 y a las 18:20 llega de nuevo `evt-9f3a` sec 4 (retroceso de estado); G-88410 EN_REPARTO sec 2 → NOVEDAD sec 3 → EN_REPARTO sec 4 (transición legítima que repite estado).
- **Fallas núcleo sembradas en el PR #482:**
  1. Deduplica por `(GuiaId, Estado)` en vez de `EventoId` (rompe transiciones legítimas como G-88410).
  2. Carrera check-then-insert (`AnyAsync` + `Add` + `SaveChanges`) sin índice único.
  3. No valida `Secuencia`: un evento viejo puede pisar el estado actual.
- **Fallas adicionales:** notificación no atómica, sobreingeniería (MassTransit + RabbitMQ + Worker CQRS para 200 eventos/día), tests solo happy path, `guia!` sin validar nulo.
- **Falsos positivos (ruido):** nombres inglés/español, `DateTimeOffset.UtcNow` (está bien), 200 en duplicado (correcto para idempotencia), `await` inline de la notificación, guardar `RecibidoEn`.
- **Twist por defecto:** corrección con el mismo `eventoId` (reintento = mismo id + mismo contenido → ignorar; corrección = mismo id + contenido distinto → aplicar con política; revisar el índice único). Alternos: (A) una fuente no manda `Secuencia`; (B) no se puede modificar el esquema esta semana.
- **Rúbrica:** 1) anclaje en evidencia, 2) detección de fallas e impacto, 3) proporcionalidad y trade-offs, 4) verificación y uso crítico de IA, 5) defensa y adaptabilidad.
- **Gates:** G1 evidencia (dim 1 ≥ 2) · G2 fallas (al menos 2 de las 3 núcleo) · G3 defensa (dim 5 ≥ 2 y no se bloquea con el twist).
- **Archivos:**
  - `README.md`
  - `01-diseno-prueba.md` (documento para presentar)
  - `02-guion-llamada.md`
  - `03-rubrica-y-puntuacion.md`
  - `caso/hoja-del-caso.md` (lo único que ve el aspirante)
  - `caso/solucion-referencia.md` (solo evaluador)

### P2 · Debugging en vivo (pair debugging) — SOLO IDEA, no materializada

- Repo .NET 8 + xUnit pequeño que compila y falla (2 tests rojos); el aspirante depura en vivo 40 min con IA permitida, el entrevistador observa y responde solo preguntas del sistema; luego arreglo + verificación + twist. Mide análisis en acción (hipótesis, depuración, verificación experimental).
- Variante **P2B**: simulación de incidente con "información bajo demanda" (el entrevistador solo revela datos si el candidato los pide; sin repo; 30–35 min). Mide qué información pide, cómo prioriza hipótesis y cuándo mitiga.
- No se materializó porque se priorizó P1 y P3.

### P3 · El requerimiento tal como llega — MATERIALIZADA en `prueba-requisitos-dotnet/`

- **Mecánica:** brief real de una dueña de producto, con huecos y contradicciones **sin avisar**. El entrevistador hace de PO y solo responde lo que le preguntan. El aspirante lee, pregunta, construye en un starter .NET 8 + xUnit lo que alcance, escribe `NOTAS.md` (decisiones/supuestos, pendientes, preguntas abiertas) y defiende en el cierre.
- **Duración:** 40 min (versión 30): encuadre 3 / lectura 8 / preguntas al PO 7 / construcción 16 / cierre 6.
- **Encuadre (sin aviso):** "Te voy a compartir un requerimiento tal como me llegó… Yo hago de dueña de producto: puedes preguntarme lo que necesites. Puedes usar IA si quieres… Al final déjame en `NOTAS.md` lo que asumiste y lo que queda pendiente."
- **Brief (`caso/brief.md`):** "Cancelación de guías" — 7 reglas.
- **Las 7 cascaritas y respuestas del PO:**
  1. **C1 Contradicción reglas 1 vs 2:** regla 1 (cualquier estado no ENTREGADO) vs regla 2 (ya recogida, solo EN_BODEGA). PO: "la regla 1 quedó mal redactada: antes de recoger se puede; una vez recogida, solo EN_BODEGA".
  2. **C2 Fecha/hora:** "día hábil", zona horaria y límite exacto de las 6:00 p.m. PO: hora Colombia UTC-5; día hábil lunes a viernes con festivos colombianos; el límite exacto lo decide el candidato y lo anota.
  3. **C3 Hueco de tarifa:** guía no recogida cancelada después del límite no está definida. PO: "no lo habíamos pensado… ¿tú qué propones?"
  4. **C4 Idempotencia vs auditoría:** qué es "dos veces", qué se audita, dos clics concurrentes. PO: la app no manda clave de idempotencia; cada solicitud se audita; el candidato decide cómo identificar el duplicado.
  5. **C5 SLA imposible:** p95 < 150 ms con validación en línea de ~400 ms a GeoValida. PO: "Comercial pide ese SLA… ¿qué propones tú?".
  6. **C6 Tabla ausente:** "tarifa preferencial (ver tabla adjunta)" y no hay tabla. PO: "no la adjunté… deja el corporativo fuera por ahora y anótalo como pendiente".
  7. **C7 Alcance oculto:** notificar y reembolsar; ¿qué pasa si el reembolso falla? PO: la notificación es un evento existente; el reembolso lo hace el equipo de pagos; deja el punto de integración y decide qué pasa si falla.
- **Entregable esperado:** servicio `Evaluar` implementado hasta donde alcance + al menos un test + `NOTAS.md`. No tiene que terminar todo.
- **Rúbrica:** 1) detección de huecos y contradicciones, 2) calidad de preguntas y uso de la respuesta, 3) decisiones y trazabilidad, 4) solución y verificación, 5) defensa y uso crítico de IA.
- **Gates:** G1 detección (dim 1 ≥ 2: al menos 2 cascaritas identificadas y comunicadas o documentadas) · G2 trazabilidad (dim 3 ≥ 2) · G3 defensa (dim 5 ≥ 2). **Falla automática de G1:** no preguntar nada al PO y no dejar preguntas ni supuestos en `NOTAS.md`.
- **Starter (`caso/starter/`):** solución .NET 8 + xUnit con `Guias.Cancelaciones` (EstadoGuia, Guia, SolicitudCancelacion, ResultadoCancelacion, `CancelacionService` con `Evaluar` que lanza `NotImplementedException`), `Guias.Cancelaciones.Tests` con un test de ejemplo (arranca en rojo) y `NOTAS.md`. Compila con `dotnet build`; correr con `dotnet test` dentro de `starter/`.
- **Archivos:**
  - `README.md`
  - `01-diseno-prueba.md`
  - `02-guion-entrevistador.md`
  - `03-rubrica-y-puntuacion.md`
  - `caso/brief.md`
  - `caso/solucion-referencia.md` (solo evaluador)
  - `caso/starter/`

## 4. Referencia externa consultada

- Artículo: https://ai-universitaire.com/es/disenar-evaluaciones-anti-ia/ (Assaad Jmal, profesor de Automática).
- 5 métodos y su mapa a lo nuestro: práctica real/falla inyectada → P2; defensa oral y "¿y si…?" → P1 y P3; datos propios no indexados → caso específico de Interrapidísimo; auditar alucinaciones de IA → P1 (PR #482); evaluar el proceso → piensa en voz alta, `NOTAS.md`, qué rechazó de la IA.
- Es un artículo de educación superior, con sesgo comercial (enlace de afiliado) y framing "anti-IA" distinto al nuestro; sirve como respaldo conceptual de defensa en vivo + auditoría crítica + caso específico.
- Transparencia que sí aplica: la regla del juego ("puedes usar IA; evaluamos lo que la IA no hace por ti"), **no** las respuestas ni avisar de las trampas.

## 5. Repositorio y reglas de uso

- **Repo:** https://github.com/jesuudev06/ia-scan, rama `main`. Commit inicial: `07c0177` (P1 + P3). Este archivo se agrega en el siguiente commit.
- **No compartir el repo completo con aspirantes:** contiene rúbricas, guiones y soluciones de referencia.
  - Para P1 compartir solo: `prueba-senior-dotnet/caso/hoja-del-caso.md`.
  - Para P3 compartir solo: `prueba-requisitos-dotnet/caso/brief.md` + `prueba-requisitos-dotnet/caso/starter/` (idealmente en zip).
- **Presentación:** `01-diseno-prueba.md` de cada propuesta.
- **Antes de aplicar:** leer `02-guion-*.md` + `caso/solucion-referencia.md`, tener abierta la hoja de puntuación y hacer un piloto con un colega.
- **Convención de commits:** no ejecutar `git commit` ni `git push` sin autorización explícita del usuario.

## 6. Estado actual y pendientes

- [x] P1 materializada y revisada.
- [x] P3 materializada; starter .NET 8 compila (test de ejemplo falla por `NotImplementedException`).
- [x] Repo GitHub creado y primer push realizado.
- [ ] Piloto de P1 y/o P3 con colegas para calibrar tiempos y anclas.
- [ ] Decidir si se materializa P2 (debugging en vivo) y/o P2B (incidente bajo demanda).
- [ ] Ajustar guiones/rúbricas con lo aprendido en el piloto.
