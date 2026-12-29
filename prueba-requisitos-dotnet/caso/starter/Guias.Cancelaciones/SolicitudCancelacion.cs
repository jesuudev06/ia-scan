namespace Guias.Cancelaciones;

public sealed record SolicitudCancelacion(
    string GuiaId,
    DateTimeOffset SolicitadaEn);
