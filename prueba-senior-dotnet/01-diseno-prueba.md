# Prueba técnica senior .NET — Revisión de caso en vivo

**Versión:** 1.0 · **Duración:** 40 min (mínimo 30) · **Modalidad:** videollamada con pantalla compartida

## 1. El problema que resuelve

Necesitamos incorporar perfiles senior. Hoy cualquier aspirante tiene IA al alcance y eso está bien: un senior la usa, revisa lo que produce y decide con criterio. El problema es otro: llegan candidatos que pegan lo que la IA les da sin analizarlo, no verifican, no detectan errores y no pueden explicar sus decisiones.

**Objetivo:** detectar esa diferencia —criterio técnico vs. "hacer por hacer"— en 30–45 minutos, sin prohibir la IA, sin tarea previa y sin depender de detectores.

## 2. La idea en una frase

> La IA puede producir el borrador, pero no puede sentarse en la llamada a defenderlo.

Todo ocurre en vivo: el aspirante recibe un caso corto, lo analiza en voz alta, puede usar IA libremente y después defiende su análisis frente a preguntas y un cambio de contexto. Al que no analiza se le cae la conversación.

## 3. Cómo funciona (40 min)

| Bloque | Min | Qué pasa |
|---|---|---|
| Encuadre | 3 | Se explica la dinámica: caso, IA permitida, pensar en voz alta |
| Análisis | 15 | El aspirante lee la hoja del caso y comenta mientras el entrevistador observa en silencio |
| Defensa | 17 | Preguntas: qué está pasando, qué le falta al PR, qué haría primero, cómo lo comprobaría |
| Twist | 4 | Un dato nuevo cambia el contexto: ¿se adapta o se derrumba? |
| Cierre | 1 | "¿Qué te haría cambiar de opinión? ¿Qué dejaste fuera?" |

**Material del aspirante:** una sola hoja (`caso/hoja-del-caso.md`) con un ticket de operación, un extracto de logs, un PR propuesto (escrito por un compañero con apoyo de IA, con 3 fallas núcleo sembradas) y restricciones reales (~200 eventos/día, reintentos, entrega esta semana).

**Twist por defecto:** "el transportador ahora puede reenviar el mismo `eventoId` con el contenido corregido; ¿cómo distingues un reintento de una corrección?". Hay dos alternos.

## 4. Qué mide

| Dimensión | Qué observa | Señal de senior | Señal de alerta |
|---|---|---|---|
| 1. Anclaje en evidencia | ¿Sus afirmaciones salen del log y del código? | Cita la línea, reconstruye la secuencia, dice qué dato le falta | Habla en generalidades, no abrió los logs |
| 2. Detección de fallas | ¿Ve lo que el PR rompe, con impacto y severidad? | Encuentra las 3 fallas núcleo, prioriza, descarta ruido | "LGTM", solo comenta estilo, o marca todo como crítico |
| 3. Proporcionalidad | ¿Decide según el contexto o aplica receta? | Índice único + validar secuencia; deja RabbitMQ fuera | Sobreingeniería o reescribirlo todo |
| 4. Verificación y uso de IA | ¿Comprueba lo que dice? ¿Revisó lo que le dio la IA? | Propone tests de duplicado, orden y concurrencia; muestra qué rechazó de la IA | "Funciona", "la IA me lo dio y se ve bien" |
| 5. Defensa y adaptabilidad | ¿Sostiene sus decisiones y cambia con evidencia nueva? | Defiende con razones, acepta correcciones, se adapta al twist | No explica su propio planteo, se bloquea con el twist |

## 5. Decisión

**Gates eliminatorios** (no suman, filtran): no ancla el diagnóstico en la evidencia · no identifica al menos 2 de las 3 fallas núcleo · no defiende sus decisiones en la defensa o con el twist.

**Puntaje:** 5 dimensiones × 0–3 = 15. Gates OK + ≥11 = contratar; gates OK + 8–10 = duda (segunda entrevista o referencia); cualquier gate fallido o <8 = no continuar.

## 6. Por qué funciona

- **No es detective de IA.** La IA es bienvenida; lo que se evalúa es el criterio alrededor de su output. El que la usa bien suma evidencia: dice qué verificó y qué rechazó.
- **La defensa no se terciariza.** El aspirante puede generar con IA un diagnóstico o un PR, pero no puede hacer que la IA responda en vivo una repregunta sobre lo que él mismo acaba de plantear.
- **El caso es específico.** La respuesta genérica de un LLM ("usar una cola, manejar excepciones, revisar concurrencia") no cumple los requisitos ni encuentra las fallas sembradas: hay que contrastarla con el log y con el código.
- **Revisar código generado por IA es la habilidad misma.** El acto central es exactamente lo que hará en el cargo: pasarle el output de una IA por el filtro del criterio.
- **Es objetivo.** Mismo caso, mismo guion, rúbrica con anclas conductuales, dos evaluadores con puntuación independiente.

## 7. Lo que no es (y no hacemos)

- No es detección de IA ni prohibición: no hay trampa ni persecución.
- No es trivia de C# ni preguntas de memoria.
- No es take-home sin defensa: respeta el tiempo del candidato y cuida la marca empleadora.
- No evalúa estilo de código ni dominio de frameworks.

## 8. Operación

1. **Piloto:** aplicar a 2 o 3 internos (un senior reconocido, un mid) esta semana para calibrar tiempos y anclas.
2. **Evaluadores:** mismo caso y mismo guion; puntúan por separado antes de comentar.
3. **Logística:** compartir la hoja en pantalla al inicio; cronómetro visible; consentimiento para grabar (opcional).
4. **Cierre:** puntuar en los 5 minutos siguientes a la llamada; dar feedback breve al candidato.
5. **Límites:** una llamada de 40 min es una muestra, no una garantía; se mitiga con gates, rúbrica y, si hay dudas, una segunda conversación.

**Riesgos conocidos:** nervios del candidato (mitigado por el encuadre "no es examen, puedes usar IA") · sesgo del entrevistador (mitigado con guion y anclas) · candidato carismático con respuestas vacías (mitigado por gates de evidencia y detección).
