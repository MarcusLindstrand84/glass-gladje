namespace Glassgladje.Application.Agent;

internal static class AgentText
{
    public static bool ContainsAny(string text, params string[] words) =>
        words.Any(w => text.Contains(w, StringComparison.OrdinalIgnoreCase));
}
