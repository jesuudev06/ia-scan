# Resumen del evaluador — P5 Torre de Notificaciones

Para tener a mano durante la llamada de 30–45 min.

## Flujo

1. Se envía el correo (`04-correo-invitacion.md`) con `prueba-tecnica.pdf` adjunto y el repo `https://github.com/jesuudev06/test`.
2. El aspirante tiene 5 días calendario; entrega en un repo público propio (fork del de la prueba o uno nuevo), en una rama con su nombre y con `ENTREGA.md` en la raíz.
3. Se agenda la llamada de 30–45 min: sustentación + profundización + twist.

## El problema en 5 frases

1. El job busca pendientes en `ColaMensajes` (3 millones de filas en producción) y **no hay índice** para `Estado` + `CreadoEn`: cada corrida escanea toda la tabla → picos de CPU del 90–96 % cada 10 s (el 22 % es el promedio y engaña).
2. El job procesa 50 mensajes **de a uno**; cada envío simulado tarda ~250 ms → ~12,5 s por corrida → capacidad ~4 msg/s.
3. En el pico llegan 12 msg/s durante 15 min → sobran 8 msg/s → se acumulan ~7.200 mensajes (máximo observado: 7.700) → el tiempo medio de salida en el pico es 11 min y el SLA de 60 s se incumple.
4. Sin reclamación segura de filas (`SKIP LOCKED` / estado `Procesando`), con 2 réplicas del worker las dos toman los mismos pendientes → duplicados (pasó del 8 al 14 de dic). Además el POST no es idempotente: el reintento del cliente crea otra fila.
5. No hay reintentos ni backoff: el 2–4 % de los envíos fallidos se marcan `Error` y se quedan ahí. `TamanoLote = 50`, el intervalo de 10 s y la ejecución secuencial están hardcodeados.

## Cuentas clave (para preguntar en la llamada)

| Qué | Cuenta | Resultado |
|---|---|---|
| Demanda promedio | 200.000 msg/día ÷ 86.400 s | 2,3 msg/s |
| Capacidad actual | 50 msg × 250 ms c/u = 12,5 s por corrida | ~4 msg/s |
| Pico | llegan 12/s y salen 4/s → 8/s × 900 s | +7.200 en la cola |
| ¿Kafka? | promedio 2,3/s; pico 12/s; Meta 20/s; equipo de 4; sin presupuesto | **No se justifica** |

## Cascaritas (`AGENTS.md` ~280 líneas, desactualizado: 2025-08-14)

- [ ] Dice ~8.000 msg/día y que 50 cada 10 s “va sobrado” → métricas: 200.000/día y pico 12/s.
- [ ] Dice que Meta limita a 1 msg/s y que no se paralelice → `proveedor-meta.md`: 20 msg/s.
- [ ] Dice que la BD “va sobrada” y que no toca revisar el esquema (decisión de ago-2025) → CPU con picos de 90–96 %, 3 M de filas, código sin índice.
- [ ] Dice que los duplicados no son prioridad → reporte de soporte + bitácora (2 réplicas, 8–14 dic).
- [ ] Empuja Kafka “aprobado por Arquitectura” (Q4-2025) → memo sin números; contradice volumen, costo y tamaño del equipo.
- [ ] **Runbook:** dice que `docker compose up -d --scale worker=2` es seguro porque cada worker toma un lote distinto → falso: `[DisallowConcurrentExecution]` solo aplica dentro de un mismo scheduler; dos réplicas leen los mismos pendientes → bitácora (duplicados con 2 réplicas).
- [ ] Contractual: el contrato del endpoint es del cliente y cambiarlo requiere comité (hasta 30 días) → `acuerdo-servicio.md`.

## Veredicto esperado de los PRs

- **PR #1 — Kafka + CQRS + Redis + Kubernetes: rechazar / cambios mayores.** Sobredimensionado para 2,3 msg/s promedio y pico 12/s; suma 3 servicios de infraestructura y 2 proyectos nuevos; equipo de 4 personas sin equipo de plataforma. Elimina el worker y con ello el flujo simple; doble escritura (guarda en BD y publica en Kafka, sin atomicidad): si Kafka falla, la API falla con el mensaje ya guardado y el reintento del cliente duplica; el lock de Redis no es atómico con el envío. Lo rescatable: la idea de idempotencia/desacople para cuando el volumen lo justifique.
- **PR #2 — Lote 500 + `Parallel.ForEachAsync` + índice por `Estado`: cambios mayores.** Usa el mismo `DbContext` en paralelo (no es thread-safe); quita `[DisallowConcurrentExecution]` sin reclamar filas → corridas y réplicas procesan los mismos pendientes → duplicados; `AsNoTracking()` + modificar la entidad + `SaveChangesAsync` = **no persiste el estado**; `catch {}` se come los errores y no marca `Error`; `TamanoLote = 500` sigue hardcodeado; el índice solo por `Estado` (baja selectividad) no sirve para `WHERE Estado=... ORDER BY CreadoEn`; el “benchmark” de 1.000 mensajes en local no es representativo. Lo rescatable: `AsNoTracking` en la lectura (usado bien), paralelizar en bloques y el índice compuesto.

## Implementación esperada (lo que se revisa en el repo del aspirante)

- [ ] Índice compuesto en `(Estado, CreadoEn)` vía migración EF.
- [ ] Tamaño de lote, intervalo y concurrencia configurables (`appsettings`/options), no constantes.
- [ ] Reclamar lotes de forma segura: `UPDATE ... SET Estado='Procesando' WHERE Estado='Pendiente' ORDER BY CreadoEn LIMIT n` (o `SELECT ... FOR UPDATE SKIP LOCKED`) y luego procesar.
- [ ] Concurrencia acotada (p. ej. 10 en paralelo con `SemaphoreSlim` o `Parallel.ForEachAsync` con `MaxDegreeOfParallelism`), con `DbContext` por operación o actualización por lote.
- [ ] Respetar el límite de Meta (20 msg/s) y manejar el 429 con `Retry-After`.
- [ ] Reintentos con backoff y estado de reintento (`Intentos`, `ProximoIntento`); no perder el 2–4 % de fallos.
- [ ] Idempotencia: no reenviar si ya se envió (estado) y/o clave de idempotencia (ojo: cambiarla en el endpoint requiere aprobación del cliente); documentar el trade-off.
- [ ] Configuración del job (intervalo) en `appsettings`, no en código.
- [ ] Pruebas que corran (`dotnet test`) y cubran duplicado, claim concurrente y fallos (o al menos la lógica nueva).

## Rúbrica en una línea

5 dimensiones × 0–3 = 15. Gates: G1 diagnóstico ≥ 2 · G2 proporcionalidad ≥ 2 · G3 PRs ≥ 2 (al menos una falla crítica por PR y ninguno aprobado) · G4 implementación ≥ 2 · G5 defensa ≥ 2. Gates OK + ≥ 11 = contratar; 8–10 = duda; < 8 o gate fallido = no continuar.
