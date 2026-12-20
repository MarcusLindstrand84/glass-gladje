using System.Text.Json;

namespace Glassgladje.Application.Common;

public static class JsonStringList
{
    public static List<string> Deserialize(string? json) =>
        JsonSerializer.Deserialize<List<string>>(json ?? "[]") ?? [];

    public static List<string> DeserializeOrEmpty(string? json)
    {
        try
        {
            return Deserialize(json);
        }
        catch
        {
            return [];
        }
    }
}
