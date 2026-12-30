namespace Mensajeria.Webhooks;

/// <summary>Bus interno de eventos. En este ejercicio es un doble en memoria.</summary>
public interface IPublicador
{
    void Publicar(EventoNormalizado evento);
}
