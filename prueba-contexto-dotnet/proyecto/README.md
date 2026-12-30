# Hub de Mensajería — Receptor de webhooks (Gupshup)

Proyecto base .NET 8 para el receptor de webhooks del Hub de Mensajería.

## Estructura

| Ruta | Qué es |
|---|---|
| `Mensajeria.Webhooks/` | Librería con los modelos, interfaces, dobles en memoria y `EventoService` (a implementar) |
| `Mensajeria.Webhooks.Api/` | API mínima con el endpoint `POST /webhooks/gupshup` ya cableado |
| `Mensajeria.Webhooks.Tests/` | Pruebas xUnit (incluye un test de ejemplo que arranca en rojo) |
| `ejemplos/` | Payloads JSON de ejemplo enviados por el proveedor |
| `archivos-contexto/` | Contexto del proyecto recibido del equipo de producto y del líder |
| `NOTAS.md` | Decisiones, supuestos, pendientes y preguntas abiertas |

## Cómo correr

```powershell
dotnet test
```

```powershell
dotnet run --project Mensajeria.Webhooks.Api
```

El token compartido del ambiente de pruebas está en `Mensajeria.Webhooks.Api/appsettings.json` (clave `Gupshup:Token`). El endpoint espera el header `X-Gupshup-Token`.

## Dónde está la lógica

La lógica de procesamiento va en `Mensajeria.Webhooks/EventoService.cs` (`Procesar`). Puedes modificar los modelos o agregar lo que necesites.
