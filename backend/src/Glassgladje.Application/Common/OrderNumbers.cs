using System.Text.RegularExpressions;

namespace Glassgladje.Application.Common;

public static partial class OrderNumbers
{
    public const string Pattern = @"^GG-\d{8}-\d{4}$";

    public static string Create() =>
        Create(DateTime.UtcNow, Random.Shared.Next(1000, 9999));

    public static string Create(DateTime utcNow, int suffix) =>
        $"GG-{utcNow:yyyyMMdd}-{suffix}";

    public static bool IsValid(string? value) =>
        !string.IsNullOrEmpty(value) && OrderNumberRegex().IsMatch(value);

    [GeneratedRegex(Pattern)]
    private static partial Regex OrderNumberRegex();
}
