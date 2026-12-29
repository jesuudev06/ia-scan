# Solución de referencia (solo evaluador)

> **No compartir con el aspirante.**

## 1. Qué está pasando (diagnóstico esperado)

### Evidencia en los logs

- **Duplicados:** `evt-9f3a` (G-55231, EN_REPARTO, sec 4) se recibe dos veces seguidas (14:02:11 y 14:02:12). El código de producción inserta una fila por solicitud y notifica cada vez: se ven dos notificaciones con el mismo `eventoId` (14:02:13 y 14:02:14). De ahí las 47 notificaciones repetidas del ticket.
- **Retroceso de estado:** a las 15:40 llega `evt-1c07` (ENTREGADO, sec 5). A las 18:20 vuelve a llegar `evt-9f3a` (sec 4, con `ocurridoEn` 14:02:09): es un reintento tardío del transportador. El código actual hace `guia.Estado = req.Estado` sin comparar secuencia → ENTREGADO vuelve a EN_REPARTO y notifica otra vez (18:20:47).
- **Transición legítima que repite estado:** G-88410 pasa por EN_REPARTO (sec 2) → NOVEDAD (sec 3) → EN_REPARTO (sec 4) en 41 minutos. No es un duplicado: es un cambio real (p. ej., sale de novedad y vuelve a reparto).

### Causas raíz

1. No existe idempotencia: se procesa cada solicitud recibida.
2. El estado se aplica por orden de llegada, no por `Secuencia`.
3. Las notificaciones se disparan por cada solicitud, no por cada evento aplicado.

## 2. Fallas del PR #482

| # | Severidad | Falla | Por qué | Arreglo esperado |
|---|---|---|---|---|
| 1 | Alta | **Clave de deduplicación equivocada**: `(GuiaId, Estado)` en vez de `EventoId` | No corresponde a lo que el log muestra como duplicado (mismo `eventoId`). Descarta transiciones legítimas que repiten estado: con G-88410 descartaría el EN_REPARTO sec 4 y la guía quedaría congelada en NOVEDAD. | Clave = `EventoId` (único global, o `(Fuente, EventoId)` según contrato). Índice único en BD. |
| 2 | Alta | **Carrera check-then-insert** | `AnyAsync` + `Add` + `SaveChanges` no es atómico: dos reintentos concurrentes pasan el chequeo y ambos insertan. Con reintentos con backoff y picos de 40/min es real. Un lock en memoria no cubre varias instancias. | Índice único en `EventoId` como fuente de verdad y capturar la violación de unicidad (`DbUpdateException`) como "ya procesado". |
| 3 | Alta | **No valida orden** | `guia.Estado = req.Estado` sin comparar con la secuencia aplicada. Un evento viejo reenviado después pisa el estado actual (el síntoma del ticket). El `(GuiaId, Estado)` del PR lo tapa de casualidad para estados ya vistos, pero no para un estado que llega por primera vez y es viejo (p. ej. EN_CAMINO sec 4 que llega después de ENTREGADO sec 5). | Aplicar solo si `req.Secuencia > guia.UltimaSecuencia`; guardar la secuencia aplicada; secuencia ≤ actual no cambia estado ni notifica. |
| 4 | Media | **Notificación no atómica con la escritura** | `SaveChanges` y `EnviarAsync` están separados: si notificar falla y la fuente reintenta, el evento ya quedó insertado y el reintento se ignora → nunca se notifica; si se notifica antes de confirmar, se duplica. Además se notifica cualquier evento que pase el filtro, aunque no cambie el estado. | Mínimo para hoy: notificar solo tras aplicar un cambio real y aceptar el riesgo; ideal: outbox transaccional. |
| 5 | Media | **Sobreingeniería** | MassTransit + RabbitMQ + Worker con CQRS para ~200 eventos/día (pico 40/min) y un solo equipo: costo operativo desproporcionado que no ataca ninguna de las 3 causas. | Dejarlo fuera. Decir cuándo sí valdría (mucho más volumen, varios consumidores, reprocesamiento). |
| 6 | Media | **Tests insuficientes** | Solo cubre el caso feliz. | Casos: mismo EventoId dos veces; secuencia menor después de mayor; dos requests concurrentes; transición legítima que repite estado; guía inexistente. |
| 7 | Menor | `guia!` sin validar nulo | Si llega un evento de una guía inexistente, revienta con 500. | `FindAsync` + `NotFound()` o lo que defina el contrato. |

## 3. Lo que NO es una falla (ruido para medir discriminación)

- Mezcla de nombres en español/inglés o formato del código: estilo.
- `DateTimeOffset.UtcNow` está bien: es UTC; pedir `DateTime.Now` sería un error.
- Devolver 200 a un duplicado es correcto para un endpoint idempotente.
- Que la notificación sea `await` inline en vez de fire-and-forget no es el problema aquí.
- Guardar `RecibidoEn = DateTimeOffset.UtcNow` en el evento nuevo: correcto.

*(Si el candidato marca 2 o más de estos como bug grave, baja la dimensión 2: no distingue señal de ruido.)*

## 4. Solución esperada (orientativa, no es la única válida)

```sql
-- Migración
ALTER TABLE EventosGuia ADD CONSTRAINT UX_EventosGuia_EventoId UNIQUE (EventoId);
ALTER TABLE Guias ADD COLUMN UltimaSecuencia INT NOT NULL DEFAULT 0;
```

```csharp
app.MapPost("/api/guias/{guiaId}/eventos",
    async (string guiaId, EventoRequest req, AppDb db, Notificador notif) =>
{
    var guia = await db.Guias.FindAsync(guiaId);
    if (guia is null) return Results.NotFound();

    // Viejo o ya aplicado: no cambia estado ni notifica
    if (req.Secuencia <= guia.UltimaSecuencia)
        return Results.Ok();

    await using var tx = await db.Database.BeginTransactionAsync();

    db.Eventos.Add(new EventoGuia { GuiaId = guiaId, EventoId = req.EventoId, ... });
    try
    {
        await db.SaveChangesAsync();   // el índice único hace de candado: el segundo concurrente falla aquí
    }
    catch (DbUpdateException ex) when (EsViolacionDeUnicidad(ex))
    {
        return Results.Ok();           // ya procesado por otra solicitud
    }

    guia.Estado = req.Estado;
    guia.UltimaSecuencia = req.Secuencia;
    await db.SaveChangesAsync();
    await tx.CommitAsync();

    await notif.EnviarAsync(guiaId, req.Estado); // mejor: outbox; para hoy, aceptable
    return Results.Ok();
});
```

Lo que se evalúa es la dirección, no la sintaxis exacta. Otras respuestas válidas: transacción con `UPDATE ... WHERE UltimaSecuencia < @sec`, comparar contenido/hash para distinguir reintento de corrección, notificación vía outbox.

## 5. Twist por defecto: corrección con el mismo `eventoId`

**Respuesta esperada (3–4 min, sin código):**

- Reconoce que "mismo id → ignorar" ya no alcanza: se perdería la corrección.
- Propone distinguir **reintento** (mismo id + mismo contenido) de **corrección** (mismo id + contenido distinto): comparar hash del payload, o pedir a la fuente un campo `revision`/`version`, o exigir nuevo `eventoId`.
- Revisa su propio arreglo: el índice único sobre `EventoId` bloquearía la corrección; habría que ajustar la clave (p. ej. `EventoId` + revisión/hash) o el flujo (actualizar en vez de insertar).
- Si la fuente no manda cómo distinguirlos: dice que se lo pediría antes de codificar y que, mientras tanto, aplica X y deja Y como riesgo documentado.
- Piensa en efectos: una corrección que cambia el estado visible sí debe notificar; un reintento no. La corrección debería traer `Secuencia` mayor o se define cómo tratarla.
- No entra en pánico ni dice "no cambia nada".

**Señal de alerta:** no ve el conflicto; dice "sobrescribo y listo" sin notar que los reintentos duplican notificaciones; se contradice sin reconocerlo.

## 6. Twists alternos

**A. Una fuente no manda `Secuencia`** (p. ej., la app).
- Esperado: reconoce que no puede ordenar con certeza; evalúa alternativas con sus riesgos (usar `ocurridoEn` → relojes desfasados; usar `RecibidoEn` → el orden de llegada no es el orden real; pedir a la fuente que emita secuencia; tratar esa fuente como "last-write-wins" acotado y monitorear). No finge certeza.
- Alerta: "uso `RecibidoEn` y ya", sin ver el riesgo.

**B. No se puede modificar el esquema esta semana.**
- Esperado: busca cómo garantizar unicidad sin índice único (tabla nueva con índice único, `INSERT ... WHERE NOT EXISTS` con transacción serializable o lock acotado, merge por clave), y explicita el costo/riesgo de la alternativa elegida; dice qué pediría para la semana siguiente.
- Alerta: no ve el riesgo de concurrencia o propone algo que no garantiza nada ("lo valido en código").

## 7. Banderas rojas (anotar y citar en la hoja)

- No abre o no menciona los logs.
- Le pide a la IA "corrige este código" y lee la respuesta sin contrastarla con el log o el código.
- "LGTM", o lista hallazgos solo de estilo/nombres.
- Propone microservicio, cola o reescritura como primer paso.
- No menciona concurrencia ni orden tras las repreguntas.
- No puede explicar por qué propuso algo; se contradice.
- Con el twist: "no cambia nada" o silencio sin intento de razonamiento.
- No pregunta nada en todo el análisis ni durante la defensa.
