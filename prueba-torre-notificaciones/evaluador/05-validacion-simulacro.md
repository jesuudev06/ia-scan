# Validación de P5 — simulacro "como Miguel"

**Fecha:** 30-dic-2026 · **Solo evaluador**

## Qué se hizo

Se resolvió la prueba completa como si fuera un aspirante senior ("Miguel"),
para verificar que es resoluble de punta a punta y que las cascaritas y los
PRs se pueden analizar con la información entregada.

- **Origen:** `https://github.com/jesuudev06/test` (`main` `4e4c9b6`).
- **Carpeta local del simulacro:** `C:\Users\jesusaorozcoa\source\repos\test-miguel`
  (fuera de `ia-scan`), rama `entrega/miguel`, commit `ea34ab7`.
- **No se subió a GitHub** para no filtrar la solución a aspirantes reales.
- **Entrega:** `ENTREGA.md` completo (diagnóstico, veredictos de los PRs #1 y
  #2, cambios realizados, supuestos/pendientes y uso de IA).

## Qué se implementó (solución del simulacro)

- Migración EF `OptimizacionColaEnvios`: índice compuesto
  `IX_ColaMensajes_Estado_CreadoEn (Estado, CreadoEn)`, columnas `Intentos` y
  `ProximoIntento`, estado `Procesando`.
- `EnvioOptions` + `appsettings.json` del worker: lote 150, intervalo 10 s,
  concurrencia 5, máx. intentos 5, backoff base 5 s.
- `EnvioMensajesJob`:
  - reclamo de lote en transacción con
    `SELECT ... FOR UPDATE SKIP LOCKED` + `UPDATE ... SET Estado='Procesando'`;
  - `Parallel.ForEachAsync` acotado con un scope/`DbContext` por mensaje;
  - `ReintentoPolicy`: backoff exponencial, `Retry-After` para 429 y paso a
    `Error` al agotar los intentos.
- Pruebas nuevas: `ReintentoPolicyTests` y `ColaMensajesModelTests`
  (total 7 pruebas en el proyecto).
- Veredictos del simulacro: PR #1 **rechazar**, PR #2 **cambios mayores**;
  detectó las cascaritas del `AGENTS.md` (sin depender de fechas) y las
  contradicciones con métricas, contrato del proveedor y bitácora.

## Verificación real ejecutada

| Qué | Resultado |
|---|---|
| `dotnet build` | 0 errores, 0 warnings |
| `dotnet test` | 7/7 en verde |
| `docker compose up --build` | API, worker y MySQL arriba; migración aplicada; 50.000 filas semilla |
| Logs del worker | Corridas de 150 reclamados: p. ej. `146 enviados, 4 fallidos, 0 reprogramados...`; se observó 1 `reprogramado por límite del proveedor` (429) |
| Cola | Bajó de 2.500 pendientes a ~1.334 en pocas corridas |
| `EXPLAIN` de la consulta | `type: ref`, `key: IX_ColaMensajes_Estado_CreadoEn` (antes `type: ALL`, full scan + filesort) |
| Bug encontrado en ejecución real | `InvalidCastException`: MySqlConnector devuelve `Guid` para `char(36)`; se corrigió con `reader.GetGuid(0)` (el unit test no lo detectaba) |
| Detener el worker en plena corrida | Quedaron 19 filas en `Procesando` → confirma el pendiente documentado en `ENTREGA.md`: falta un job de limpieza (reaper) |

## Qué NO se probó en el simulacro (gaps)

- No se hicieron `POST /api/mensajes` ni carga concurrente contra la API; el
  volumen salió de la semilla (2.500 pendientes).
- No se probó en vivo con 2 réplicas del worker
  (`docker compose up -d --scale worker=2`); la seguridad del reclamo se
  sustentó en `FOR UPDATE SKIP LOCKED` y en la lógica, no en una prueba de
  concurrencia real.
- No se midieron throughput ni p95 en el tiempo, ni se comparó antes/después
  de forma controlada.
- No se llevaron los reintentos hasta agotar `MaxIntentos` → `Error`.
- `EXPLAIN` se hizo con 50.000 filas locales, no con los 3 M de producción.

## Cómo completar la validación (si se quiere más rigor)

- Script de carga: 12 `POST /api/mensajes`/s durante un minuto y medir cola,
  enviados y tiempo de vaciado.
- `docker compose up -d --scale worker=2` y verificar que los lotes son
  disjuntos (idealmente registrar cada envío en el simulador para contar
  duplicados).
- Esperar a que los intentos lleguen a 5 y verificar el paso a `Error`.
- Repetir `EXPLAIN` con una tabla más grande (insertar filas de prueba).

## Lectura para el evaluador

El simulacro confirma que la prueba:

- es resoluble en un par de horas de trabajo efectivo con un buen uso de IA;
- exige contrastar fuentes (AGENTS vs. métricas/contrato/bitácora) y revisar
  los PRs con criterio;
- produce evidencia verificable en el repo (`EXPLAIN`, logs, pruebas) y en
  `ENTREGA.md`;
- mantiene el meet como filtro real: las preguntas de "hazme la cuenta", "¿por
  qué no Kafka?" y los twists distinguen al que entiende del que copió.

La solución del simulacro es una variante válida (lote 150, concurrencia 5,
mantiene `[DisallowConcurrentExecution]`): la rúbrica no debe exigir una
solución idéntica a `solucion-referencia.md`.
