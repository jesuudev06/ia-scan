using System.Text.Json.Serialization;

namespace Mensajeria.Webhooks;

/// <summary>
/// Payload crudo que Gupshup envía al webhook.
/// Ver el anexo técnico del proveedor v2 y la carpeta ejemplos/.
/// </summary>
public sealed class EventoGupshup
{
    [JsonPropertyName("eventId")]
    public string? EventoId { get; set; }

    /// <summary>Valores posibles en el anexo: "message", "message-event" u otros.</summary>
    [JsonPropertyName("type")]
    public string? Tipo { get; set; }

    /// <summary>Marca de tiempo Unix del sobre.</summary>
    [JsonPropertyName("timestamp")]
    public long Timestamp { get; set; }

    [JsonPropertyName("message")]
    public MensajeGupshup? Mensaje { get; set; }

    [JsonPropertyName("messageEvent")]
    public EventoEstadoGupshup? EventoEstado { get; set; }
}

public sealed class MensajeGupshup
{
    [JsonPropertyName("id")]
    public string? Id { get; set; }

    [JsonPropertyName("from")]
    public string? De { get; set; }

    [JsonPropertyName("type")]
    public string? Tipo { get; set; }

    [JsonPropertyName("text")]
    public string? Texto { get; set; }
}

public sealed class EventoEstadoGupshup
{
    [JsonPropertyName("id")]
    public string? Id { get; set; }

    [JsonPropertyName("status")]
    public string? Estado { get; set; }

    /// <summary>Marca de tiempo Unix del cambio de estado.</summary>
    [JsonPropertyName("timestamp")]
    public long Timestamp { get; set; }
}
