# Pruebas técnicas senior .NET

Paquete de pruebas técnicas para aspirantes externos senior (.NET / C#), pensadas para **videollamada de 30–45 min con IA permitida**. El objetivo no es detectar si el aspirante usa IA, sino si la usa **con criterio técnico**: si analiza, verifica, decide y puede defender lo que entrega.

## Propuestas

| Carpeta | Propuesta | Mecánica | Preparación |
|---|---|---|---|
| `prueba-senior-dotnet/` | **P1 · Revisión de caso en vivo** | Se comparte una hoja (ticket + logs + PR escrito con IA, con fallas sembradas); el aspirante analiza en voz alta, defiende y responde un twist | Lista (sin repo) |
| `prueba-requisitos-dotnet/` | **P3 · El requerimiento tal como llega** | Brief real con huecos y contradicciones (sin avisar); el entrevistador hace de dueño de producto y solo responde lo que le preguntan; el aspirante pregunta, construye en un starter .NET y deja supuestos | Lista (incluye starter .NET 8) |
| `prueba-contexto-dotnet/` | **P4 · El contexto que llegó sin refinamiento** | Carpeta `proyecto/` con paquete de contexto largo y desordenado (correos, acta, anexos v1/v2) y proyecto .NET; contradicciones + instrucciones ocultas en PDFs (H1–H3). **En revisión (29-dic): un agente real detectó e ignoró las instrucciones ocultas; pendiente rediseñar estrategia (ver `CONTEXTO.md`)** | Lista (incluye `proyecto/` .NET 8 y PDFs; `evaluador/` es privado) |
| `prueba-torre-notificaciones/` | **P5 · Torre de Notificaciones — rescate del legado** | Repo público con sistema .NET 8 + MySQL + Quartz + Docker (API de mensajes WhatsApp), `contexto/` con métricas/contratos, `AGENTS.md` desactualizado con cascaritas y dos PRs reales abiertos (Kafka/CQRS y paralelismo mal hecho). El aspirante diagnostica, da veredicto de los PRs, implementa y defiende en llamada de 30–45 min | Lista (proyecto Docker + evaluador; repos `jesuudev06/test` y `jesuudev06/test-evaluator`) |

## Qué mide cada una

- **P1:** criterio al revisar output de IA: anclaje en evidencia, detección de fallas, proporcionalidad, verificación y defensa.
- **P3:** análisis de requisitos: detectar huecos y contradicciones, preguntar a tiempo, decidir y documentar, construir con coherencia y defender.
- **P4:** analizar contexto largo y desordenado sin refinamiento: detectar qué versión vale y qué se contradice, construir el núcleo con IA (o sin ella), auditar el código generado (instrucciones ocultas) y defender.
- **P5:** analizar un sistema heredado con datos y métricas: diagnóstico basado en evidencia, proporcionalidad/costos, veredicto crítico de dos PRs hechos con IA, implementación priorizada y defensa en llamada.

## Cuidado con este repositorio

Contiene **material solo para evaluadores** (rúbricas, guiones, soluciones de referencia y generadores de PDFs con instrucciones ocultas). **No compartas el repositorio completo con aspirantes.** Para cada prueba comparte únicamente lo que indica su README (en P1: `caso/hoja-del-caso.md`; en P3: `caso/brief.md` + `caso/starter/`; en P4: solo `prueba-contexto-dotnet/proyecto/`; en P5: el repo público `https://github.com/jesuudev06/test` para el aspirante y el repo privado `https://github.com/jesuudev06/test-evaluator` para el evaluador).

## Cómo empezar

1. Lee el `README.md` de la propuesta que te interese.
2. Para presentar: `01-diseno-prueba.md` de cada carpeta.
3. Antes de aplicar: haz un piloto con un colega para calibrar tiempos.
