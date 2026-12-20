namespace Glassgladje.Application.Common;

public static class VatCalculator
{
    /// <summary>
    /// Extracts VAT from a price that already includes VAT.
    /// </summary>
    public static decimal AmountFromInclusive(decimal amountInclVat, decimal vatRate) =>
        Math.Round(amountInclVat * vatRate / (1 + vatRate), 2, MidpointRounding.AwayFromZero);
}
