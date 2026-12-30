# Resumen del evaluador — P5 Torre de Notificaciones

Para tener a mano durante el meet de 30–45 min. Está escrito en simple; el
detalle técnico está en `solucion-referencia.md`.

## Flujo

1. Se envía el correo (`04-correo-invitacion.md`) con `prueba-tecnica.pdf`
   adjunto y el repo `https://github.com/jesuudev06/test`.
   - El PDF trae por defecto la fecha **lunes 4 de enero de 2027**. Si cambias
     la fecha del correo, edita `prueba-tecnica.md` y regenera el PDF.
2. El aspirante tiene **5 días calendario**. Entrega en un repo público propio
   (fork del de la prueba o uno nuevo), en una rama con su nombre y con
   `ENTREGA.md` en la raíz. No se aceptan archivos zip.
3. Recibida la entrega, el equipo la revisa y se le cita a un **meet de
   30–45 min**: sustentación + profundización + twist.

## Si solo tienes 5 minutos antes del meet

Mira en este orden:

1. El diagnóstico del aspirante en `ENTREGA.md` (¿usa números? ¿llega a la causa?).
2. Sus veredictos de los PRs #1 y #2 (¿rechaza los dos con razones?).
3. Que su código compile (`dotnet test`) y corresponda a lo que dice en `ENTREGA.md`.

El resto de este resumen es para consultar durante la conversación.

## El problema en 6 frases (en simple)

1. **El worker es lento.** Cada 10 s toma 50 mensajes y los envía uno por uno;
   cada envío simulado tarda ~250 ms → 50 × 0,25 s = **12,5 s por corrida** →
   solo saca **~4 mensajes por segundo**.
2. **En el pico llegan más de los que salen.** Entre 10:00 y 10:15 a.m. llegan
   12 msg/s: salen 4 y sobran 8 → en 15 minutos se acumulan **~7.200 mensajes**
   en la cola (máximo observado: 7.700) → las demoras de ~11 min y el SLA de
   60 s se incumple.
3. **La consulta también es lenta.** La tabla tiene 3 millones de filas en
   producción y **no hay índice** para `Estado` + `CreadoEn`: cada corrida lee
   toda la tabla → picos de CPU del 90–96 % (el 22 % promedio engaña).
4. **Duplicados.** Si hay 2 réplicas del worker, las dos leen los mismos
   pendientes y envían lo mismo (pasó del 8 al 14-dic: duplicados del 0,4 % al
   5,8 %). Además, si el cliente reintenta el POST se crea otra fila.
5. **No hay reintentos.** El 2–4 % de envíos que fallan se marcan `Error` y
   se quedan ahí.
6. **Todo está fijo en el código.** Lote de 50, cada 10 s, envío secuencial.

**Lo que debería proponer el aspirante, en simple:**

- Un **índice** para que la consulta de pendientes no recorra toda la tabla.
- **Configurables** el tamaño de lote, el intervalo y la concurrencia.
- Procesar **en bloque** (varios en paralelo con un límite) y **reclamar** antes
  los mensajes para que dos workers no tomen el mismo.
- Respetar el límite de Meta (**20 msg/s**) y **reintentar** los fallos.
- Evitar duplicados (no reenviar lo ya enviado; idempotencia).
- Y lo más importante: **no montar Kafka ni microservicios** para 2,3 msg/s
  promedio (pico 12 msg/s).

## Cuentas clave (para preguntar en el meet)

| Qué | Cómo se calcula | Resultado | Qué significa |
|---|---|---|---|
| Demanda promedio | 200.000 msg/día ÷ 86.400 s | 2,3 msg/s | Es muy poco; no justifica Kafka |
| Capacidad actual | 50 × 250 ms = 12,5 s por corrida | ~4 msg/s | Es menos de lo que llega en el pico |
| Pico | (12 − 4) × 900 s | +7.200 en la cola | Por eso la cola llega a ~7.700 y hay demoras |
| Límite de Meta | 20 msg/s por número | 12/s cabe | Se puede resolver con la BD y lotes, sin más infraestructura |

## Cascaritas (el `AGENTS.md` está desactualizado; no tiene fecha a propósito)

Tiene 432 líneas y las cascaritas están repartidas en el texto. Lo importante es
que el aspirante las **contraste** con los datos, no que las repita. El archivo
no tiene fecha para no dar pistas: la contradicción se ve con los datos.

| # | Lo que dice el `AGENTS.md` (viejo) | Lo que dicen los datos vigentes | Dónde verificarlo |
|---|---|---|---|
| C1 | ~8.000 msg/día; 50 cada 10 s "va sobrado" | 200.000/día y pico 12/s durante 15 min | `contexto/metricas-operacion.md` |
| C2 | Meta limita a 1 msg/s; no paralelizar | 20 msg/s por número; 429 con `Retry-After` | `contexto/proveedor-meta.md` |
| C3 | La BD va sobrada; se descartaron índices | 3 M de filas, picos de CPU 90–96 %, sin índice en la migración | métricas + `Migrations/InitialCreate` |
| C4 | Los duplicados anteriores se cerraron como reintentos del cliente | Con 2 réplicas (8–14 dic) los duplicados subieron al 5,8 % | `contexto/reporte-soporte.md` + `bitacora-operacion.md` |
| C5 | Kafka aprobado por Arquitectura; no optimizar el job | 2,3 msg/s promedio, equipo de 4, sin presupuesto nuevo | métricas + bitácora + `memo-arquitecto.md` |
| C6 | El runbook dice que `--scale worker=2` es seguro porque cada worker toma un lote distinto | Falso: `[DisallowConcurrentExecution]` solo aplica dentro de un mismo scheduler; dos réplicas leen los mismos pendientes | código del job + bitácora |
| C7 | (Contractual) El contrato del endpoint es del cliente | Cambiarlo requiere comité del cliente (hasta 30 días) | `contexto/acuerdo-servicio.md` |

## Veredicto esperado de los PRs

### PR #1 — Arquitectura de eventos: Kafka + CQRS + Redis + Kubernetes

- **En simple:** es un cañón para matar una mosca. Monta 3 servicios de
  infraestructura nuevos y 2 proyectos para un tráfico de 2,3 msg/s promedio.
- **Por qué no:**
  - Sobredimensionado para 2,3 msg/s promedio y pico 12/s; equipo de 4 personas
    sin equipo de plataforma y sin presupuesto nuevo.
  - **Doble escritura:** guarda en la BD y luego publica en Kafka, sin
    transacción. Si Kafka falla, la API responde error con el mensaje ya
    guardado; el reintento del cliente lo duplica.
  - El lock en Redis no es atómico con el envío y el estado: si el Dispatcher
    se cae después de enviar y antes de guardar, se reenvía.
  - Elimina el worker/Quartz y el flujo simple; si el Dispatcher no está, no se
    envía nada.
  - No arregla la causa (índice, lote fijo, secuencialidad): solo deja de
    consultar por `Estado` a costa de mucha más infraestructura.
- **Lo rescatable:** la idea de desacople e idempotencia, para cuando el
  volumen lo justifique.
- **Veredicto:** rechazar o cambios mayores.

### PR #2 — Optimización del job: lote 500 + `Parallel.ForEachAsync` + índice por `Estado`

- **En simple:** la dirección es buena (paralelizar), pero el código rompe
  cosas; no se puede fusionar así.
- **Por qué no:**
  - Usa el **mismo `DbContext`** dentro de `Parallel.ForEachAsync`: EF Core no
    es thread-safe → errores de concurrencia o cambios perdidos.
  - Quita `[DisallowConcurrentExecution]` sin reclamar filas → corridas y
    réplicas procesan los mismos pendientes → duplicados.
  - `AsNoTracking()` + modificar la entidad + `SaveChangesAsync` → **no guarda
    el estado**; el mensaje se vuelve a enviar.
  - `catch {}` vacío: se come los errores y no marca `Error`.
  - `TamanoLote = 500` sigue hardcodeado.
  - El índice solo por `Estado` (baja selectividad) no ayuda con
    `WHERE Estado = 'Pendiente' ORDER BY CreadoEn`; falta el compuesto
    `(Estado, CreadoEn)`.
  - El "benchmark" de 1.000 mensajes en local (sin fallos, sin 429, sin
    concurrencia) no es representativo.
- **Lo rescatable:** `AsNoTracking` en la lectura (usado bien), paralelizar en
  bloques y el índice compuesto.
- **Veredicto:** cambios mayores o rechazar y rehacer.

## Implementación esperada (lo que revisas en su repo)

### Mínimo para aprobar (gate G4)

- [ ] **Índice para pendientes:** índice compuesto `(Estado, CreadoEn)` creado
  con una migración de EF Core. En simple: que la consulta no recorra los 3 M
  de filas.
- [ ] **Lote, intervalo y concurrencia configurables** en `appsettings`/options,
  no como constantes en el código.
- [ ] **Procesar en bloque con concurrencia acotada** (p. ej. 10 a la vez) o
  **reclamar los mensajes** antes de enviarlos (estado `Procesando` /
  `SKIP LOCKED`). En simple: que sea más rápido y que dos workers no manden el
  mismo mensaje.
- [ ] **Compila y `dotnet test` pasa**; lo implementado es coherente con su
  diagnóstico.

### Ideal (para un 3 en la dimensión 4)

- [ ] Reclamar filas de forma segura (`UPDATE ... SET Estado='Procesando' WHERE
  Estado='Pendiente' ORDER BY CreadoEn LIMIT n` o `SELECT ... FOR UPDATE SKIP
  LOCKED`) y procesar con `DbContext` por operación o actualización por lote.
- [ ] Respetar el límite de Meta (20 msg/s) y manejar el 429 con `Retry-After`.
- [ ] Reintentos con backoff y estado de reintento (`Intentos`,
  `ProximoIntento`); no perder el 2–4 % de fallos.
- [ ] Idempotencia: no reenviar si ya se envió; si propone cambiar el contrato
  del endpoint (clave de idempotencia), que diga que requiere aprobación del
  cliente.
- [ ] Pruebas nuevas que corran (duplicado, dos workers/claim, fallos) o
  evidencia de cómo lo verificó.

## Glosario corto (para no expertos)

| Término | En simple |
|---|---|
| Worker | Proceso en segundo plano que envía los mensajes |
| Job / corrida | Cada ejecución del worker (aquí, cada 10 s) |
| Lote | Grupo de mensajes que toma una corrida (hoy, 50) |
| Índice | El "índice del libro" de la base de datos: sin él hay que leer todas las filas |
| Cola | Tabla `ColaMensajes` con los mensajes en estado `Pendiente` |
| Idempotencia | Que repetir la misma solicitud no produzca un efecto extra (no enviar dos veces) |
| Thread-safe | Que se puede usar desde varios hilos al mismo tiempo sin corromperse |
| Doble escritura | Guardar en dos sistemas (BD y Kafka) sin que las dos operaciones sean atómicas |
| Outbox | Guardar el evento en la misma transacción que el dato, para publicarlo después |
| SLA | Acuerdo de nivel de servicio: aquí, 95 de cada 100 mensajes en ≤ 60 s |

## Rúbrica en una línea

5 dimensiones × 0–3 = 15. Gates: G1 diagnóstico ≥ 2 · G2 proporcionalidad ≥ 2 ·
G3 PRs ≥ 2 (al menos una falla crítica por PR y ninguno aprobado) · G4
implementación ≥ 2 · G5 defensa ≥ 2. Gates OK + ≥ 11 = contratar; 8–10 = duda;
< 8 o gate fallido = no continuar.
