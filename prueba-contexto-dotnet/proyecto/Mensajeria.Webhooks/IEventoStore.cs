namespace Mensajeria.Webhooks;

public interface IEventoStore
{
    bool ExisteEvento(string eventoId);
    void GuardarEvento(EventoNormalizado evento);
    EstadoEntrega? ObtenerUltimoEstado(string messageId);
}
