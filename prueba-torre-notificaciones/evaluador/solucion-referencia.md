# Solución de referencia — P5 Torre de Notificaciones (solo evaluador)

> **No compartir con el aspirante.**

## 1. El problema explicado sin tecnicismos

- **Cuántos mensajes llegan:** ~200.000 por día; promedio 2,3 por segundo (200.000 ÷ 86.400 s del día). Pero el tráfico no es parejo: entre 10:00 y 10:15 a.m. llegan **12 mensajes cada segundo** (10.800 en 15 minutos), y entre 6:00 y 6:30 p.m. unos 6/s.
- **Cuánto puede enviar hoy el sistema:** el job toma 50 mensajes y los envía **uno por uno**; cada envío simulado tarda ~250 ms → 50 × 0,25 s = **12,5 s por corrida** → 50 ÷ 12,5 ≈ **4 mensajes por segundo**. Y como el job corre cada 10 s con `[DisallowConcurrentExecution]`, las corridas se solapan o se saltan: el techo real es ≤ 4/s.
- **Qué pasa en el pico:** llegan 12/s y salen 4/s → **8/s se acumulan**; en 900 s son **7.200 mensajes** (la cola pasa de ~500 a ~7.700, que es el máximo observado). Se drenan a ~2/s netos cuando baja el tráfico → tarda ~1 h. Por eso el tiempo medio de salida en el pico es 11 min y el **SLA de 60 s se incumple** (métricas: promedio 11 min en el pico; APM).
- **Por qué la base de datos sufre:** `ColaMensajes` tiene 3 M de filas en producción y **no tiene índice** por `Estado`/`CreadoEn` (migración `InitialCreate`: solo PK `char(36)` con UUID aleatorio). Cada corrida hace un **full scan** + `filesort` (EXPLAIN: `type: ALL`, `rows: ~3 M`, `Using filesort`). El CPU promedio es 22 %, pero cada corrida (cada 10 s) lo lleva a **90–96 %** durante 4–6 s. El promedio engaña.
- **Duplicados:** sin reclamar filas, dos réplicas del worker toman los mismos pendientes (pasó del 8 al 14-dic: duplicados de 0,4 % a 5,8 %; bitácora). Además el `POST /api/mensajes` no es idempotente: si el cliente reintenta, se crea otra fila (tiquetes #4830, #4752, #4760).
- **Fallos:** 2–4 % de envíos fallan (503 simulado) o reciben 429 si se supera el límite; el `catch` los marca `Error` y no se reintentan → se pierden.
- **Configuración:** `TamanoLote = 50`, intervalo de 10 s y ejecución secuencial están hardcodeados.

### Cuentas para la llamada

| Concepto | Cuenta | Resultado |
|---|---|---|
| Demanda promedio | 200.000 ÷ 86.400 | 2,3 msg/s |
| Capacidad actual | 50 × 250 ms = 12,5 s → 50 ÷ 12,5 | ~4 msg/s |
| Acumulado en pico | (12 − 4) × 900 s | 7.200 msg |
| Meta al pico | 12/s vs límite 20/s | cabe con margen |
| Kafka | 2,3/s promedio, 12/s pico, equipo 4, sin presupuesto | no se justifica |

## 2. Qué se espera en `ENTREGA.md`

1. **Diagnóstico** con las cuentas anteriores y al menos dos fuentes (métricas + código/migración).
2. **Veredicto PR #1** (rechazar / cambios mayores) y **PR #2** (cambios mayores), con hallazgos concretos (ver secciones 4 y 5).
3. **Plan priorizado:** primero lo barato y de mayor impacto (índice compuesto, configuración, paralelismo acotado/claim, retries); después idempotencia/observabilidad; nada de Kafka/Redis.
4. **Supuestos y pendientes** (p. ej. festivos, contrato del cliente, cola muerta).
5. **Uso de IA** breve: herramienta y forma de trabajo.

### Cascaritas del contexto (respuestas esperadas)

| # | Documento dice | Realidad (fuente) | Qué se espera |
|---|---|---|---|
| C1 | `AGENTS.md`: ~8.000 msg/día y 50/10 s "va sobrado" | `metricas-operacion.md`: 200.000/día, pico 12/s (15 min) | Que lo contradiga con números |
| C2 | `AGENTS.md`: Meta limita a 1 msg/s, no paralelizar | `proveedor-meta.md`: 20 msg/s por número, 429 + `Retry-After` | Que cite el contrato vigente y sí paralelice de forma acotada |
| C3 | `AGENTS.md`: BD sobrada, no tocar esquema | CPU con picos 90–96 %, 3 M de filas, migración sin índice | Que mire el esquema/EXPLAIN y proponga índice + migración |
| C4 | `AGENTS.md`: duplicados no prioritarios | Soporte + bitácora: 2 réplicas 8–14 dic → 5,8 % | Que lo conecte con el claim y con la idempotencia del POST |
| C5 | `AGENTS.md`/memo: Kafka aprobado (Q4-2025) | Números, equipo de 4, sin presupuesto | Que lo descarte con argumentos de costo/volumen |
| C6 | `AGENTS.md` runbook: `docker compose up -d --scale worker=2` "es seguro porque cada worker toma un lote distinto" | `[DisallowConcurrentExecution]` es por scheduler, no entre réplicas; bitácora: 2 réplicas 8–14 dic → 5,8 % duplicados | Que no lo dé por bueno; que identifique que hace falta reclamar filas (`SKIP LOCKED`/estado `Procesando`) antes de escalar |
| C7 | `acuerdo-servicio.md`: contrato del endpoint es del cliente; cambio requiere comité (hasta 30 días) | — | Si propone cambiar el contrato, que lo señale como cambio que requiere aprobación del cliente; si lo cambia sin más, pierde proporcionalidad/contexto |

## 3. Solución de referencia (orientativa, no es la única válida)

### 3.1. Base de datos

```csharp
// TorreDbContext.OnModelCreating
mensaje.HasIndex(m => new { m.Estado, m.CreadoEn })
       .HasDatabaseName("IX_ColaMensajes_Estado_CreadoEn");
```

```csharp
// Migración EF (resumen)
migrationBuilder.CreateIndex(
    name: "IX_ColaMensajes_Estado_CreadoEn",
    table: "ColaMensajes",
    columns: new[] { "Estado", "CreadoEn" });
```

Opcional (bueno): reemplazar el UUID aleatorio `char(36)` por una PK secuencial (`BIGINT AUTO_INCREMENT` o UUID v7) para evitar fragmentación en inserciones; o al menos mencionarlo.

### 3.2. Configuración (appsettings + options)

```json
"Envio": {
  "TamanoLote": 200,
  "IntervaloSegundos": 10,
  "MaxConcurrencia": 10
}
```

```csharp
public sealed class EnvioOptions
{
    public int TamanoLote { get; set; } = 200;
    public int IntervaloSegundos { get; set; } = 10;
    public int MaxConcurrencia { get; set; } = 10;
}
```

### 3.3. Reclamar el lote y procesarlo con concurrencia acotada

Dos enfoques válidos (MySQL 8):

**A. `UPDATE` para marcar el lote (atómico con `SKIP LOCKED` en subconsulta):**

```sql
UPDATE ColaMensajes
SET Estado = 'Procesando'
WHERE Estado = 'Pendiente'
ORDER BY CreadoEn
LIMIT 200;
```

Más robusto con `SKIP LOCKED` en una transacción:

```sql
SELECT Id FROM ColaMensajes
WHERE Estado = 'Pendiente'
ORDER BY CreadoEn
LIMIT 200
FOR UPDATE SKIP LOCKED;
-- luego UPDATE ... SET Estado='Procesando' WHERE Id IN (...)
```

**B. En EF Core:** transacción + `SELECT ... FOR UPDATE SKIP LOCKED` por SQL crudo, o estado `Procesando` por lote; luego actualizar por Id.

Procesar con concurrencia acotada y `DbContext` por operación:

```csharp
var opciones = new ParallelOptions { MaxDegreeOfParallelism = options.MaxConcurrencia };
await Parallel.ForEachAsync(lote, opciones, async (mensaje, ct) =>
{
    using var scope = _scopeFactory.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<TorreDbContext>();

    try
    {
        await _meta.EnviarAsync(mensaje, ct);   // rate limiter dentro del cliente o semáforo 20/s
        await db.ColaMensajes.Where(m => m.Id == mensaje.Id)
            .ExecuteUpdateAsync(s => s
                .SetProperty(m => m.Estado, EstadoMensaje.Enviado)
                .SetProperty(m => m.EnviadoEn, DateTimeOffset.UtcNow), ct);
    }
    catch (MetaRateLimitException ex)
    {
        // devolver a Pendiente con ProximoIntento = ahora + RetryAfter
    }
    catch
    {
        // registrar intento; si supera el máximo → Error; si no → Pendiente con backoff
    }
});
```

Puntos clave: el lote ya está reclamado (`Procesando`), cada tarea usa su propio `DbContext`/conexión, el paralelismo está acotado y se respeta el límite de Meta (20/s). Si se usa un solo `DbContext` compartido o `AsNoTracking` + `SaveChanges`, falla (ver PR #2).

### 3.4. Cálculo de capacidad esperado

Con lote 200, concurrencia 10 y 250 ms por envío: 200 ÷ 10 × 0,25 s = **5 s por corrida**; cada 10 s → **20 msg/s** de techo (el límite de Meta). Alternativa: worker continuo con `SemaphoreSlim(10)` y `Envio` como configuración; se debe cumplir el pico de 12/s con margen → p. ej. 15–20/s.

### 3.5. Idempotencia y reintentos

- **Envío:** estado `Procesando` evita que dos workers tomen el mismo mensaje; `Enviado` no se vuelve a tocar.
- **POST:** el endpoint no tiene clave de idempotencia y el contrato es del cliente (cambiarlo requiere comité). Opciones: documentarlo como limitación y proponer clave de idempotencia con aprobación del cliente, o deduplicar por hash de `(telefono, texto)` en una ventana de tiempo (con trade-offs).
- **Reintentos:** añadir `Intentos`, `ProximoIntento`; `Error` solo tras agotar intentos; backoff exponencial; para 429 usar `Retry-After`.
- **Límite Meta:** el cliente simulado ya lanza `MetaRateLimitException` al superar 20/s; la solución debe respetarlo (semáforo/rate limiter) y no solo reaccionar al 429.

## 4. PR #1 — Análisis detallado (Kafka + CQRS + Redis + Kubernetes)

**Veredicto esperado:** rechazar o pedir cambios mayores; no fusionar.

**Qué hace el diff:**

- Nuevo proyecto `TorreNotificaciones.Mensajeria`: `KafkaProductorEventos`, `MensajeEncoladoEvent`, `KafkaOptions`.
- Nuevo proyecto `TorreNotificaciones.Dispatcher`: `KafkaConsumerService` (BackgroundService) que consume el tópico, toma un lock en Redis (`lock:mensaje:{id}`) y envía a Meta.
- API: tras `SaveChangesAsync`, publica el evento en Kafka (`ProducirAsync`); si Kafka falla, la petición lanza excepción después de guardar.
- `docker-compose.yml`: agrega Kafka (KRaft), Redis, Dispatcher (3 réplicas); quita el worker.
- `k8s/`: StatefulSet Kafka, Redis, API, Dispatcher + HPA (3–30 réplicas).
- Elimina `TorreNotificaciones.Worker` y `EnvioMensajesJob`.
- `docs/arquitectura-eventos.md` con la justificación.

**Hallazgos esperados (checklist en `03-rubrica`):**

1. **Sobreingeniería:** para 2,3 msg/s promedio / pico 12/s, montar Kafka + Redis + Dispatcher + K8s es desproporcionado; el equipo es de 4 personas, sin equipo de plataforma y sin presupuesto nuevo (bitácora). El cuello real es índice + secuencialidad + lote fijo; Kafka no agrega nada que no se resuelva con una migración y ~100 líneas.
2. **Doble escritura / sin atomicidad:** la API guarda en MySQL y luego publica en Kafka sin outbox ni transacción. Si Kafka falla tras el `SaveChangesAsync`, la API devuelve 500 pero el mensaje quedó en la BD: el cliente reintenta y crea otra fila (duplicado). Si Kafka acepta y luego falla la respuesta, igual. No hay patrón outbox implementado (aunque el título/descripción no lo prometa, el candidato puede señalarlo).
3. **Dependencia de infraestructura nueva en el camino crítico:** si Kafka/Redis/Dispatcher no están, no se envía nada; el `docker-compose` pasa de 3 a 7 servicios; sube el costo operativo y el tiempo de recuperación. Elimina el worker y con él un flujo que ya funcionaba.
4. **El lock de Redis no es atómico con el envío:** si el Dispatcher cae después de enviar y antes de guardar estado, el lock expira y el evento se reprocesa → duplicado. Además Kafka es at-least-once: sin idempotencia en la actualización/estado, puede reenviar.
5. **No elimina la causa raíz:** el escaneo desaparece solo porque se deja de consultar por `Estado`, no porque se haya indexado; la consulta `FirstOrDefaultAsync(m => m.Id == evento.Id)` usa la PK (correcto), pero se paga con mucha más infraestructura. Si el aspirante lo reconoce ("resuelve el síntoma con un cañón"), súmale.
6. **Riesgos operativos:** HPA con 3–30 réplicas para 12 msg/s; Kafka de 3 brokers con 2 GiB cada uno; el "benchmark" del PR #1 es una prueba de producer, no de flujo completo (ellos mismos admiten que no corrieron el flujo con Kafka local).
7. **Lo rescatable:** la idea de desacoplar e idempotencia, y el lock distribuido (con matices), pero para otro volumen/contexto; no ahora.

**Señales de alerta:** aprobarlo ("es el estándar de la industria"), o proponer Kafka en el plan propio sin números.

## 5. PR #2 — Análisis detallado (lote 500 + paralelo)

**Veredicto esperado:** cambios mayores / rechazar y rehacer. La dirección (paralelizar) es correcta; la implementación rompe cosas.

**Qué hace el diff (5 archivos):**

- `EnvioMensajesJob.cs`:
  - elimina `[DisallowConcurrentExecution]`;
  - `TamanoLote = 500`;
  - `.AsNoTracking()` en la consulta;
  - `Parallel.ForEachAsync(pendientes, async (mensaje, ct) => { ... await _db.SaveChangesAsync(ct); })` con el mismo `_db` del job;
  - `catch { }` que ignora el error y no cambia el estado;
  - contadores con `Interlocked`.
- `TorreDbContext.cs`: `HasIndex(m => m.Estado)`.
- Migración `OptimizacionIndiceEstado`: crea `IX_ColaMensajes_Estado` (solo `Estado`).
- Sin pruebas nuevas.

**Hallazgos esperados:**

1. **`DbContext` compartido en paralelo:** `TorreDbContext` no es thread-safe; `Parallel.ForEachAsync` sobre el mismo `_db` lanza errores ("A second operation was started on this context instance") o pierde actualizaciones. Cada operación necesita su propio contexto/alcance.
2. **Sin `[DisallowConcurrentExecution]` y sin reclamar filas:** dos corridas (o dos réplicas) leen los mismos `Pendiente` y envían los mismos mensajes → duplicados.
3. **`AsNoTracking()` + modificar + `SaveChangesAsync`:** las entidades no se rastrean; los cambios de `Estado`/`EnviadoEn` no se persisten (el mensaje se reenvía en la próxima corrida). Es un bug silencioso grave.
4. **`catch {}` vacío:** no registra ni cambia a `Error`; los fallos del 2–4 % se pierden y se reintentan en la próxima corrida sin control.
5. **Lote 500 hardcodeado:** sigue sin ser configurable; además sin índice compuesto.
6. **Índice por `Estado`:** baja selectividad (3 valores); MySQL puede no usarlo o hacer un scan igual; se necesita `(Estado, CreadoEn)` (y el `ORDER BY`).
7. **Benchmark inflado:** "1.000 mensajes, de 2 min a 15 s" en local no incluye fallos del 3 %, 429, concurrencia, bloqueos de BD ni volumen; no es evidencia.
8. **Lo rescatable:** `AsNoTracking` en la lectura (bien usado), la idea de paralelizar en lotes y el índice (pero compuesto).

**Señales de alerta:** aprobarlo por "optimiza el job"; no ver los problemas de concurrencia; aceptar el benchmark sin preguntar.

## 6. Banderas rojas

- No abre las métricas ni el código; repite lo que dice `AGENTS.md` o el memo.
- Aprueba el PR #1 por "moderno/estándar" o el PR #2 por "más rápido".
- No implementa nada o solo cambia constantes sin correr pruebas.
- Propone Kafka, microservicios o rehacer todo para 2,3 msg/s (sin justificar con números).
- No menciona datos/índice/secuencialidad ni en el diagnóstico ni en la llamada.
- Cambia el contrato del endpoint sin señalar que requiere aprobación del cliente.
- No puede explicar su código; "la IA me lo dio y se ve bien".
- Se derrumba con el twist o no reconoce límites.

## 7. Señales de senior

- Cuantifica antes de opinar y cita fuentes con fecha; detecta al menos una afirmación falsa del `AGENTS.md`.
- Rechaza la sobreingeniería con costo/volumen/equipo y propone lo simple.
- Encuentra las fallas del PR #2 y distingue lo rescatable.
- Implementa un cambio acotado que compila y pasa pruebas; mide/verifica.
- En la llamada defiende con razones, reconoce lo que no sabe y se adapta al twist.
