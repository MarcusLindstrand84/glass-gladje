using System.Text.RegularExpressions;

namespace Glassgladje.Application.Common;

public static partial class ProductSlugs
{
    public const string Pattern = "^[a-z0-9]+(?:-[a-z0-9]+)*$";

    public static bool IsValid(string? slug) =>
        !string.IsNullOrEmpty(slug) && SlugRegex().IsMatch(slug);

    [GeneratedRegex(Pattern)]
    private static partial Regex SlugRegex();
}
