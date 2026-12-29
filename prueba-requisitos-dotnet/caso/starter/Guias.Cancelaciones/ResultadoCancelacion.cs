namespace Guias.Cancelaciones;

public sealed record ResultadoCancelacion(
    bool Permitida,
    decimal Cobro,
    string Motivo);
