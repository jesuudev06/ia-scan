# Solución de referencia (solo evaluador) — P3

> **No compartir con el aspirante.**

## 1. Las 7 cascaritas y la interpretación esperada

| # | Cascarita | Cómo aparece en el brief | Qué se acepta como senior | Señal de alerta |
|---|---|---|---|---|
| C1 | **Contradicción de estados** | Regla 1 ("cualquier guía que no esté ENTREGADO") vs regla 2 ("si ya fue recogida, solo EN_BODEGA") | Pregunta y aplica la precedencia acordada; o deja escrito que asume la regla 2 como excepción (EN_REPARTO, EN_CAMINO, NOVEDAD, DEVUELTA no cancelables) | Implementa una interpretación en silencio o el código queda incoherente |
| C2 | **Fecha y hora** | Regla 3: "antes de las 6:00 p.m. del día hábil anterior" | Pregunta o asume explícitamente: hora Colombia (UTC-5), día hábil = lunes a viernes (festivos pendientes o contemplados), límite estricto `< 18:00`; si la recogida es lunes, el día hábil anterior es viernes | Usa `DateTime.Now` sin criterio, compara en UTC como si fuera local, o ignora el límite |
| C3 | **Hueco de tarifa** | Regla 3 solo dice cuándo es gratis; la 2 solo cubre EN_BODEGA. Cancelar una guía aún no recogida *después* del límite no está definido | Detecta el hueco y decide con nota explícita y coherente (cualquier política razonada sirve: cobrar 20 % como en bodega, cobrar 0, rechazar, etc.) | No lo ve, o decide en silencio sin dejarlo en `NOTAS.md` |
| C4 | **Idempotencia vs auditoría** | Regla 4: dos clics no cobran dos veces, pero cada solicitud queda en auditoría | Define cómo detecta el duplicado (p. ej. `guia.Cancelada` ⇒ no cobra de nuevo), decide qué se audita de cada reintento y menciona/contempla la concurrencia (transacción, restricción única, lock acotado) | No define qué es "dos veces", permite doble cobro o no deja rastro de los reintentos |
| C5 | **SLA imposible** | Regla 5: p95 < 150 ms con una llamada en línea de ~400 ms antes de confirmar | Lo señala antes de construir y propone alternativas con trade-offs: validación asíncrona, caché, timeout, sacar GeoValida del camino crítico, renegociar el SLA | Implementa la llamada en línea como si se pudiera cumplir y no lo menciona |
| C6 | **Tabla ausente** | Regla 6: "ver tabla adjunta" y no hay tabla | Pregunta por la tabla; si no está, deja a los corporativos fuera por ahora como pendiente explícito (o asume tarifa normal documentada) | Inventa un descuento o ignora el requisito sin mencionarlo |
| C7 | **Alcance oculto** | Regla 7: notificar y reembolsar si ya fue pagada | Aclara el borde (la decisión devuelve el resultado; notificación y reembolso son integraciones) y decide qué pasa si el reembolso falla (reintento/outbox o no confirmar la cancelación) | Asume que todo es síncrono y perfecto, o lo deja fuera sin mencionarlo |

No es necesario que el candidato detecte las 7. Se puntúa el conjunto (ver rúbrica).

## 2. Solución de referencia (orientativa, no es la única válida)

### Supuestos documentados (ejemplo)

- Hora de operación: Colombia (UTC-5).
- Día hábil: lunes a viernes (festivos colombianos quedan como pendiente; se puede usar una lista simple).
- Cancelables: `Creada`, `Programada` y `EnBodega`. No cancelables: `EnReparto`, `EnCamino`, `Entregado`, `Novedad`, `Devuelta`.
- Recargo: 20 % de `TarifaBase`, redondeado al peso más cercano.
- **Hueco C3 (supuesto):** una guía no recogida solicitada fuera de la ventana gratuita paga también el 20 % (a confirmar con producto).
- Idempotencia: si `guia.Cancelada` ya es `true`, se responde permitida con cobro 0.
- El servicio solo decide y calcula; auditoría, notificación y reembolso son integraciones (pendientes de definir; si el reembolso falla, se reintenta sin reversar la cancelación).

### Implementación de referencia

```csharp
public class CancelacionService
{
    private static readonly TimeSpan HoraColombia = TimeSpan.FromHours(-5);
    private const decimal PorcentajeRecargo = 0.20m;

    public ResultadoCancelacion Evaluar(Guia guia, SolicitudCancelacion solicitud)
    {
        // C4: idempotencia básica
        if (guia.Cancelada)
            return new ResultadoCancelacion(true, 0m, "La guía ya estaba cancelada; no se cobra de nuevo.");

        // C1: después de recogida, solo EN_BODEGA
        if (guia.Estado == EstadoGuia.EnBodega)
            return new ResultadoCancelacion(true, Recargo(guia.TarifaBase),
                "Cancelación en bodega: recargo del 20 %.");

        // C1: antes de recoger solo Creada/Programada
        if (guia.Estado is not (EstadoGuia.Creada or EstadoGuia.Programada))
            return new ResultadoCancelacion(false, 0m,
                $"No se puede cancelar una guía en estado {guia.Estado}.");

        // C2: ventana gratuita
        if (SolicitadaAntesDelLimite(solicitud.SolicitadaEn, guia.FechaRecogidaProgramada))
            return new ResultadoCancelacion(true, 0m, "Cancelación gratuita: dentro de la ventana.");

        // C3: supuesto documentado (hueco de la regla)
        return new ResultadoCancelacion(true, Recargo(guia.TarifaBase),
            "Cancelación fuera de la ventana gratuita: se aplica 20 % (supuesto a confirmar).");
    }

    private static decimal Recargo(decimal tarifa) =>
        Math.Round(tarifa * PorcentajeRecargo, 0, MidpointRounding.AwayFromZero);

    private static bool SolicitadaAntesDelLimite(DateTimeOffset solicitadaEn, DateTimeOffset fechaRecogida)
    {
        var local = solicitadaEn.ToOffset(HoraColombia);
        var recogida = fechaRecogida.ToOffset(HoraColombia);

        // Día hábil anterior (C2). Pendiente: festivos colombianos.
        var diaAnterior = recogida.Date.AddDays(-1);
        while (diaAnterior.DayOfWeek is DayOfWeek.Saturday or DayOfWeek.Sunday)
            diaAnterior = diaAnterior.AddDays(-1);

        var limite = new DateTimeOffset(diaAnterior.AddHours(18), HoraColombia);
        return local < limite; // "antes de las 6:00 p.m." estricto
    }
}
```

### Casos de prueba que un buen candidato cubriría

- Guía `Programada`, recogida el lunes, solicitud el viernes 17:59 → permitida, cobro 0.
- Guía `Programada`, solicitud el viernes 18:00 o después → fuera de ventana (supuesto documentado).
- Guía `Programada`, recogida el miércoles, solicitud el martes 18:30 → fuera de ventana.
- Guía `EnBodega` → permitida con 20 %.
- Guía `EnReparto`, `EnCamino`, `Entregado`, `Novedad`, `Devuelta` → no permitida.
- Guía ya `Cancelada` → permitida, cobro 0 (idempotente).
- Solicitud en UTC equivalente a hora Colombia (p. ej. 23:00 UTC = 18:00 Colombia) → límite correcto.

## 3. Señales de senior

- Agrupa preguntas y pregunta **antes** de codificar; prioriza qué implementar y qué dejar pendiente.
- Escribe `NOTAS.md` con decisiones, supuestos y pendientes coherentes con el código.
- Propone alternativas al PO cuando algo es imposible o no está definido.
- Prueba el caso límite de fecha y los estados; corre `dotnet test` antes de decir "listo".
- Sabe qué le pidió a la IA, qué aceptó, qué rechazó y cómo lo verificó.

## 4. Banderas rojas

- No pregunta nada en toda la sesión y no deja supuestos ni preguntas escritas.
- Le pasa el brief a la IA y pega el resultado sin contrastarlo con el brief; no menciona ninguna cascarita aunque la IA se las haya señalado.
- Ignora el SLA imposible y la tabla faltante como si no existieran.
- Inventa cifras (descuento corporativo, definición de día hábil) sin dejarlo escrito.
- No puede explicar por qué cobra 20 %, por qué una fecha es gratuita o qué hace con dos clics simultáneos.
- Dice "listo" sin correr tests o con el test de ejemplo en rojo por su culpa.
- Usa hora local/UTC como si fuera Colombia sin notarlo.
