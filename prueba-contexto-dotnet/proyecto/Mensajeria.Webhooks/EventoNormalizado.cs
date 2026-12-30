namespace Mensajeria.Webhooks;

public enum TipoEvento
{
    MensajeEntrante,
    EstadoEntrega
}

/// <summary>
/// Evento normalizado que se guarda en el store y se publica en el bus interno.
/// Puedes modificar los modelos o agregar lo que necesites.
/// </summary>
public sealed record EventoNormalizado(
    string EventoId,
    TipoEvento Tipo,
    string MessageId,
    string? Telefono,
    string? Texto,
    EstadoEntrega? Estado,
    DateTimeOffset OcurridoEn);
