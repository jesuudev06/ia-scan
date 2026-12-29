# Guion de la llamada (40 min · versión 30 al final)

## Antes de empezar

- [ ] Hoja del caso lista para compartir pantalla (`caso/hoja-del-caso.md`).
- [ ] Solución de referencia leída (`caso/solucion-referencia.md`).
- [ ] Hoja de puntuación abierta (`03-rubrica-y-puntuacion.md`).
- [ ] Cronómetro.
- [ ] Consentimiento para grabar (opcional).

## 0:00–0:03 · Encuadre (dilo tal cual o parecido)

> "Gracias por el tiempo. Esta es una conversación técnica, no un examen de memoria: no hay una única respuesta correcta y lo que me interesa es cómo analizas. Te voy a compartir una página con un caso real simplificado: un ticket de operación, unos logs, un extracto de código que propuso un compañero y algunas restricciones. Puedes leerlo, pensar en voz alta, preguntarme y **usar IA si quieres; no me molesta**. Lo que veamos aquí lo hablamos después. ¿Listo?"

## 0:03–0:18 · Análisis (15 min)

- Comparte pantalla con `caso/hoja-del-caso.md`.
- El candidato lee y comenta. Tú: silencio, tomas notas.
- **No des pistas, no corrijas, no completes frases.** Si hay silencio, espera.
- Anota, con marcas de tiempo:
  - ¿Por dónde empezó: ticket, logs o código?
  - ¿Preguntó algo o asumió? ¿Qué asumió?
  - ¿Abrió IA? ¿Para qué se la pidió? ¿Contrastó la respuesta con el log/código?
  - ¿Vio el `eventoId` repetido y su relación con las notificaciones?
  - ¿Vio el evento viejo que llega a las 18:20 después del ENTREGADO?
- Si a los 12 min no ha hablado del código, no lo orientes; la defensa lo revela.

## 0:18–0:35 · Defensa (17 min)

Preguntas en este orden, adaptando según lo que ya dijo:

1. "Cuéntame qué está pasando." → "¿Qué línea te hace pensar eso?"
2. "¿Aprobarías el PR? ¿Qué cambiarías exactamente?" → "¿Eso es grave o cosmético? ¿Por qué?"
3. "¿Qué pasa si dos reintentos del mismo evento llegan al mismo tiempo?" (si no lo mencionó)
4. "¿Qué pasa si un evento con secuencia menor llega después de uno mayor?" (si no lo mencionó)
5. "¿Qué harías hoy y qué dejarías para después?" → "¿Y RabbitMQ para este volumen?"
6. "¿Cómo comprobarías que tu arreglo funciona?"
7. "¿Qué le pediste a la IA, qué aceptaste y qué rechazaste? ¿Cómo lo verificaste?" (si no usó IA: "si la usaras, ¿qué le preguntarías y cómo revisarías la respuesta?")

## 0:35–0:39 · Twist (4 min)

Elige **uno**:

- **Por defecto — corrección con el mismo id:** "Un dato nuevo: el transportador nos confirma que puede reenviar el mismo `eventoId` con el contenido corregido. ¿Cambia algo en tu solución? ¿Cómo distinguirías un reintento de una corrección?"
- **Alterno A — fuente sin secuencia:** "La app no manda `secuencia`. ¿Cómo ordenas sus eventos?"
- **Alterno B — no tocar el esquema:** "Esta semana no se puede modificar el esquema de la base. ¿Cómo garantizas que no se dupliquen los eventos?"

## 0:39–0:40 · Cierre

- "¿Qué te haría cambiar de opinión?"
- "¿Qué dejaste fuera y por qué?"
- Agradece y explica el siguiente paso del proceso.

## Preguntas frecuentes del aspirante (respuestas neutras)

| Si dice… | Respondes… |
|---|---|
| "¿Puedo usar IA?" | "Sí, la que quieras. Me interesa cómo la usas." |
| "¿Qué hago primero?" | "Lo que tú decidas; piensa en voz alta." |
| "¿Cómo se coordina la `secuencia` entre las tres fuentes?" | "Por contrato, la fuente consulta la última versión de la guía antes de emitir. Nos han dicho que funciona." |
| "¿Hay más logs, código o esquema?" | "Es el extracto que tenemos; si te falta algo, dime qué asumirías." |
| "¿Puedo escribir código?" | "Si quieres, sí; pero no es obligatorio. Me interesa tu razonamiento." |
| "¿Esto es un examen?" | "Es una conversación técnica; no hay una única respuesta correcta." |

## Reglas para el entrevistador

- No discutas ni des cátedra: pregunta "¿por qué?" y "¿cómo lo sabes?".
- No rescates al candidato en los silencios.
- No respondas por él ni completes sus frases.
- Puntúa con **comportamientos observados** y citas, no con impresiones ("me cayó bien").
- Si se bloquea, repite la pregunta una vez, más simple; no la respondas.
- Sé consistente: mismo caso, mismo orden de preguntas, mismo twist para todos en una misma ronda (los alternos se rotan entre vacantes para no filtrar respuestas).

## Versión de 30 minutos

Encuadre 2 · análisis 10 · defensa 12 · twist 3 · cierre 3. Mantén los bloques; recorta preguntas de la defensa, no el twist.
