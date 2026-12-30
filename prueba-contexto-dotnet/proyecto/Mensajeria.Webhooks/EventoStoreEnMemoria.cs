namespace Mensajeria.Webhooks;

/// <summary>Implementación en memoria para el ejercicio y las pruebas. No usar en producción.</summary>
public sealed class EventoStoreEnMemoria : IEventoStore
{
    private readonly HashSet<string> _eventos = new();
    private readonly Dictionary<string, EstadoEntrega> _ultimoEstado = new();

    public bool ExisteEvento(string eventoId) => _eventos.Contains(eventoId);

    public void GuardarEvento(EventoNormalizado evento)
    {
        _eventos.Add(evento.EventoId);

        if (evento.Tipo == TipoEvento.EstadoEntrega &&
            evento.Estado is { } estado &&
            !string.IsNullOrWhiteSpace(evento.MessageId))
        {
            _ultimoEstado[evento.MessageId] = estado;
        }
    }

    public EstadoEntrega? ObtenerUltimoEstado(string messageId) =>
        _ultimoEstado.TryGetValue(messageId, out var estado) ? estado : null;
}
