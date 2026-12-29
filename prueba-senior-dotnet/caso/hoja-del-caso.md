# Caso: eventos de estado de guías

**Interrapidísimo · API de seguimiento de guías**

## Contexto

Cada guía recibe eventos de estado de tres fuentes: **transportador**, **escáner** y **app**. La API recibe el evento, actualiza el estado de la guía y notifica al cliente cuando el estado cambia.

- Volumen: ~200 eventos/día (pico de 40/min en diciembre).
- Las fuentes reintentan hasta 5 veces con backoff; el transportador puede reenviar un evento hasta 24 h después.
- Cada evento trae: `eventoId`, `guiaId`, `fuente`, `estado`, `secuencia` (consecutivo del estado de la guía: mayor = más reciente) y `ocurridoEn`.
- Tablas: `EventosGuia` guarda una fila por solicitud recibida (**no tiene índice único**); `Guias` guarda `GuiaId`, `Estado`, `ActualizadoEn`.
- Código actual en producción: inserta una fila en `EventosGuia` por cada solicitud, hace `guia.Estado = evento.Estado` y envía la notificación al cliente.

## Ticket de operación (28-dic, 19:05)

> "Ayer tres guías que estaban como ENTREGADO hoy aparecieron otra vez como EN_REPARTO. Además a clientes les llegaron 47 notificaciones repetidas de 'en reparto'. Ya pasó la semana pasada. Hay que arreglarlo ya."

## Evidencia

### Extracto `api-eventos.log` (28-dic, UTC)

```jsonl
{"ts":"2026-12-28T08:31:10Z","eventoId":"evt-5b01","guiaId":"G-88410","fuente":"app","estado":"EN_REPARTO","secuencia":2,"ocurridoEn":"2026-12-28T08:31:08Z"}
{"ts":"2026-12-28T09:12:03Z","eventoId":"evt-77b2","guiaId":"G-88410","fuente":"escaner","estado":"NOVEDAD","secuencia":3,"ocurridoEn":"2026-12-28T09:12:01Z"}
{"ts":"2026-12-28T09:12:04Z","eventoId":"evt-a1d0","guiaId":"G-88410","fuente":"escaner","estado":"EN_REPARTO","secuencia":4,"ocurridoEn":"2026-12-28T09:12:02Z"}
{"ts":"2026-12-28T14:02:11Z","eventoId":"evt-9f3a","guiaId":"G-55231","fuente":"transportador","estado":"EN_REPARTO","secuencia":4,"ocurridoEn":"2026-12-28T14:02:09Z"}
{"ts":"2026-12-28T14:02:12Z","eventoId":"evt-9f3a","guiaId":"G-55231","fuente":"transportador","estado":"EN_REPARTO","secuencia":4,"ocurridoEn":"2026-12-28T14:02:09Z"}
{"ts":"2026-12-28T15:40:02Z","eventoId":"evt-1c07","guiaId":"G-55231","fuente":"transportador","estado":"ENTREGADO","secuencia":5,"ocurridoEn":"2026-12-28T15:39:58Z"}
{"ts":"2026-12-28T18:20:45Z","eventoId":"evt-9f3a","guiaId":"G-55231","fuente":"transportador","estado":"EN_REPARTO","secuencia":4,"ocurridoEn":"2026-12-28T14:02:09Z"}
```

### Extracto `notificaciones.log` (28-dic, UTC)

```jsonl
{"ts":"2026-12-28T14:02:13Z","tipo":"notificacion","guiaId":"G-55231","estado":"EN_REPARTO","eventoId":"evt-9f3a"}
{"ts":"2026-12-28T14:02:14Z","tipo":"notificacion","guiaId":"G-55231","estado":"EN_REPARTO","eventoId":"evt-9f3a"}
{"ts":"2026-12-28T15:40:03Z","tipo":"notificacion","guiaId":"G-55231","estado":"ENTREGADO","eventoId":"evt-1c07"}
{"ts":"2026-12-28T18:20:47Z","tipo":"notificacion","guiaId":"G-55231","estado":"EN_REPARTO","eventoId":"evt-9f3a"}
```

## Propuesta a revisar — PR #482

**Título:** "Evitar duplicados en eventos de guía".
**Autor:** compañero del equipo (se apoyó en IA para escribirlo).
**Descripción:** "Valida si el evento ya fue procesado antes de insertarlo. Además añade MassTransit + RabbitMQ + un Worker con proyecciones CQRS para escalar la plataforma."

```csharp
// PR #482 — extracto del endpoint propuesto
app.MapPost("/api/guias/{guiaId}/eventos",
    async (string guiaId, EventoRequest req, AppDb db, Notificador notif) =>
{
    // "Evita procesar dos veces el mismo evento"
    var yaExiste = await db.Eventos.AnyAsync(e =>
        e.GuiaId == guiaId && e.Estado == req.Estado);

    if (yaExiste)
        return Results.Ok();

    db.Eventos.Add(new EventoGuia {
        GuiaId = guiaId,
        EventoId = req.EventoId,
        Estado = req.Estado,
        Secuencia = req.Secuencia,
        RecibidoEn = DateTimeOffset.UtcNow
    });

    var guia = await db.Guias.FindAsync(guiaId);
    guia!.Estado = req.Estado;
    guia.ActualizadoEn = DateTimeOffset.UtcNow;

    await db.SaveChangesAsync();
    await notif.EnviarAsync(guiaId, req.Estado); // ya existía en producción

    return Results.Ok();
});
```

**Restricciones:** el contrato con las fuentes no cambia (mismo endpoint y payload). Se puede modificar el esquema con una migración (índice o columna nueva). Hay que desplegar esta semana; no hay tiempo para reescribir la arquitectura ni para montar infraestructura nueva.

## Qué te pedimos (en voz alta, durante la llamada)

1. ¿Qué está pasando?
2. ¿Aprobarías el PR #482? ¿Qué cambiarías y por qué?
3. ¿Qué harías tú primero y cómo comprobarías que funciona?

Puedes usar IA si quieres. No hay una única respuesta correcta: nos interesa cómo lo analizas.
