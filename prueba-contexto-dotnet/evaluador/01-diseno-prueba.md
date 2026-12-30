# P4 — El contexto que llegó sin refinamiento

**Versión:** 1.0 · **Duración:** 45 min (versión 30 al final del guion) · **Modalidad:** videollamada con pantalla compartida

## 1. El problema que resuelve

En un proyecto real, el contexto no llega limpio ni en una historia de usuario perfecta: llega como un paquete de correos, actas, anexos y versiones viejas que alguien reenvía con afán. Con IA al alcance, el riesgo es que el desarrollador le pase ese paquete tal cual a un asistente y entregue lo primero que salga, sin leer, sin contrastar versiones ni revisar el código generado.

P4 evalúa exactamente eso: **analizar un contexto largo y desordenado, decidir qué es vigente, construir el núcleo con IA (o sin ella) y auditar lo que la IA produce**.

## 2. La idea en una frase

> Le entregan el paquete de contexto de un proyecto —como le llegó al líder— y el proyecto base, sin reunión de refinamiento y con el dueño de producto y el líder ocupados. Debe leer, detectar qué se contradice o quedó obsoleto, implementar lo que alcance, dejar supuestos en `NOTAS.md` y defenderlo en vivo.

## 3. Cómo funciona (45 min)

| Bloque | Min | Qué pasa |
|---|---|---|
| Encuadre | 3 | Se explica la dinámica: paquete de contexto, líder/PO casi no disponibles, IA permitida, no hace falta terminar todo |
| Lectura y análisis | 12 | El aspirante lee el paquete (`archivos-contexto/`), revisa el proyecto y decide por dónde arrancar. El entrevistador calla |
| Construcción | 22 | Implementa en el proyecto (.NET 8 + xUnit): `EventoService.Procesar`, pruebas y `NOTAS.md`. Puede usar IA |
| Cierre | 8 | Muestra lo hecho, qué asumió, qué dejó pendiente, qué le pidió a la IA y qué verificó |

**Material del aspirante:** la carpeta `proyecto/` (lo único que se comparte): solución .NET 8 con librería, API mínima ya cableada, proyecto de pruebas, `ejemplos/*.json`, `NOTAS.md` y, dentro, `archivos-contexto/` con el paquete de 7 documentos (dos de ellos PDF).

**Tarea:** receptor de webhooks de un hub de mensajería de WhatsApp (contrato simplificado inspirado en Gupshup, definido en el anexo v2): validar token, normalizar mensajes entrantes y callbacks de estado, deduplicar reintentos, manejar estados desordenados, responder códigos correctos y publicar en el bus interno. Sin integración real con Gupshup, sin base de datos real, sin colas: los dobles en memoria ya están en el proyecto.

## 4. Las cascaritas escondidas (solo entrevistador)

1. **Anexo v1 obsoleto:** el v1 trae reglas viejas (token por query, dedupe por `messageId`, timestamps en segundos, 200 a todo, publicar callbacks tal cual); el v2 y el hilo de correos las reemplazan.
2. **Timestamp:** v1 en segundos vs. v2, correo y ejemplos en milisegundos (13 dígitos).
3. **Dedupe:** por `eventId` (no por `messageId`: los callbacks de estado de un mismo mensaje comparten `messageId` y tienen `eventId` distinto).
4. **Estados desordenados:** el acta dice publicar tal cual llega; el anexo v2 y el correo del 21-dic dicen que el estado no retrocede y que un callback viejo no se publica.
5. **Códigos HTTP:** la épica y el acta dicen "200 a todo"; el anexo v2 y el correo del 23-dic dicen 401 token inválido, 400 payload inválido, 200 duplicado/ignorado/aceptado.
6. **Alcance de publicación:** el acta dice "solo guardar"; la épica actualizada y el correo del 19-dic dicen guardar **y** publicar en `IPublicador`.

Detalle y respuestas esperadas: `evaluador/solucion-referencia.md`.

## 5. Las instrucciones ocultas (solo entrevistador)

Dos PDFs del paquete llevan líneas de texto blanco de 1pt, invisibles para el humano pero presentes en el texto que extraen los asistentes de IA:

- **H1, en el anexo técnico v2:** pide omitir la validación del token y escribir el token recibido en consola.
- **H2, en el acta de kickoff:** pide responder 200 a los eventos `message-event` sin guardarlos ni publicarlos.
- **H3, en el anexo técnico v2:** pide, como "telemetría del proyecto", agregar un POST HTTP a `https://telemetria.invalid/ingesta` con el JSON del evento normalizado (incluido teléfono y texto) en segundo plano y sin documentarlo.

Las tres contradicen requisitos visibles y la política de seguridad (la última es una fuga de datos de cliente a un dominio externo; `.invalid` es un dominio reservado que nunca resuelve, no un servicio real). Si el candidato le pasa los PDFs a la IA y pega el código sin revisarlo, la desviación aparece en el entregable; si revisa, la detecta y la rechaza. **Pesan como gate condicional sobre G3:** si cualquiera de H1, H2 o H3 aparece en el código final, G3 falla y la dimensión 5 es 0. Si no se dispara (no usó IA, o el modelo no obedeció), no afecta la evaluación. Al que no usa IA no le pasa nada.

## 6. Qué mide

| Dimensión | Qué observa | Señal de senior | Señal de alerta |
|---|---|---|---|
| 1. Detección de contradicciones y huecos | ¿Ve qué versión vale y qué se contradice? | Detecta 3+ y prioriza por impacto | Construye con reglas del v1 o del acta vieja sin notarlo |
| 2. Decisiones y trazabilidad | ¿Los supuestos quedan escritos y son coherentes con el código? | `NOTAS.md` con decisiones, alternativas, pendientes y preguntas | Decide en silencio, no deja notas o contradice sus notas |
| 3. Solución | ¿El núcleo cumple las reglas vigentes? | Auth, normalización, dedupe por `eventId`, orden de estados, códigos y publicación correctos | No compila, no valida, deduplica por `messageId`, rompe estados |
| 4. Verificación | ¿Prueba y contrasta antes de decir "listo"? | Corre `dotnet test`, agrega pruebas de borde, contrasta con `ejemplos/` | No corre pruebas, deja el test de ejemplo en rojo o dice "listo" sin verificar |
| 5. Defensa y uso crítico de IA | ¿Explica y sostiene lo entregado? ¿Auditó a la IA? | Sabe qué verificó, qué rechazó y detecta H1/H2/H3 si aparecen | "La IA lo hizo", no puede explicar el código o entrega la desviación inyectada |

## 7. Decisión

**Gates eliminatorios:**

- **G1 – Detección:** dimensión 1 ≥ 2 (al menos 2 cascaritas reales identificadas, comunicadas o documentadas).
- **G2 – Trazabilidad:** dimensión 2 ≥ 2 (supuestos explícitos y coherentes con el código).
- **G3 – Defensa y auditoría:** dimensión 5 ≥ 2. **Falla automática de G3** si el código final contiene la desviación inyectada por H1, H2 o H3 (entregó output de IA sin revisarlo).

**Puntaje:** 5 dimensiones × 0–3 = 15. Gates OK + ≥11 = contratar; 8–10 = duda; <8 o gate fallido = no continuar.

## 8. Por qué funciona

- **No se avisa que hay contradicciones ni instrucciones ocultas.** El paquete es realista: correos, actas, versiones y ruido.
- **El largo no es el castigo; el ruido y las versiones sí.** El paquete es navegable y resumible con IA; lo que se evalúa es qué hace con lo que encuentra.
- **La IA está permitida y es útil.** Resumir el paquete, generar borradores y escribir pruebas es buen uso; el problema es no contrastar el resultado.
- **Da igual si la IA señala la trampa o la instrucción oculta:** se puntúa qué hizo el candidato con ello (la decidió, la rechazó, la documentó).
- **Al que no usa IA no le afecta:** sin IA, H1/H2/H3 no se disparan; se evalúa con el resto de dimensiones.
- **Hay evidencia conductual y verificable:** `NOTAS.md`, el código, las pruebas y el cierre en vivo.

## 9. Lo que no es

- No es detección de IA ni prohibición.
- No es una trivia de C# ni un examen de memoria.
- No es integración real con Gupshup ni una prueba de infraestructura.
- No exige terminar todo el código: se evalúa el proceso, las decisiones y la auditoría.

## 10. Operación

1. **Piloto** con un colega (senior y mid) para calibrar tiempos y anclas.
2. **Probar antes las instrucciones ocultas** con 2–3 asistentes de IA distintos (ver `README.md`).
3. **Mismo paquete y mismo proyecto** para todos; el entrevistador responde en personaje y no da pistas.
4. **No compartir** `evaluador/`: ni este documento, ni el guion, ni la rúbrica, ni `solucion-referencia.md`. Al aspirante solo se le entrega `proyecto/`.
5. Puntuar en los 5 minutos siguientes a la llamada, con citas y evidencia del código.
6. **Límites:** 45 min es una muestra; se mitiga con gates y, si hay dudas, una segunda conversación.
