namespace Mensajeria.Webhooks;

public enum ResultadoEstado
{
    Aceptado,
    Duplicado,
    Ignorado,
    Rechazado
}

/// <summary>Resultado de procesar un evento: estado lógico, código HTTP y motivo.</summary>
public sealed record ResultadoProcesamiento(
    ResultadoEstado Estado,
    int CodigoHttp,
    string Motivo);
