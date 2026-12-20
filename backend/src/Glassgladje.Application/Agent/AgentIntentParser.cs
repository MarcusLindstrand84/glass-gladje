using Glassgladje.Application.DTOs;

namespace Glassgladje.Application.Agent;

public static class AgentIntentParser
{
    private static readonly Dictionary<string, string[]> FlavorMap = new()
    {
        ["jordgubb"] = ["jordgubb", "strawberry", "bär", "bar"],
        ["vanilj"] = ["vanilj", "vanilla", "klassisk", "klassiker"],
        ["choklad"] = ["choklad", "choklad", "kakao", "mörk", "mork"],
        ["karamell"] = ["karamell", "salt", "havssalt", "havsalt"],
        ["hallon"] = ["hallon", "raspberry"],
        ["pistage"] = ["pistage", "pistachio"],
        ["citron"] = ["citron", "lemon", "syra", "frisk", "syra"],
        ["kanel"] = ["kanel", "bulle", "kanelbulle", "kardemumma"],
        ["blåbär"] = ["blåbär", "blabar", "blueberry"],
        ["kokos"] = ["kokos", "lime", "tropisk", "coconut"],
        ["lakrits"] = ["lakrits", "salmiak", "licorice"],
        ["honung"] = ["honung", "timjan", "ört", "ort"]
    };

    public static AgentIntent Parse(string message, IReadOnlyList<AgentChatMessage>? history)
    {
        var text = message.ToLowerInvariant();
        if (history is { Count: > 0 })
        {
            var prior = string.Join(' ', history.TakeLast(4).Select(h => h.Content));
            text = prior.ToLowerInvariant() + " " + text;
        }

        var intent = new AgentIntent();

        if (AgentText.ContainsAny(text, "nöt", "notter", "nötter", "pistageallerg", "jordnöt"))
            intent.ExcludeNuts = true;
        if (AgentText.ContainsAny(text, "laktos", "mjölkfri", "mjolkfri", "mejerifri", "mejerifritt"))
            intent.PreferLactoseFree = true;
        if (AgentText.ContainsAny(text, "vegan", "växtbaserad", "växtbaserat", "inget mejeri", "utan mejeri"))
            intent.PreferVegan = true;
        if (AgentText.ContainsAny(text, "gluten", "glutenfri", "celiaki"))
            intent.PreferGlutenFree = true;
        if (AgentText.ContainsAny(text, "ägg", "aggallerg"))
            intent.ExcludeEgg = true;

        if (AgentText.ContainsAny(text, "fest", "kalas", "party", "middag", "gäster", "gaster"))
            intent.Occasion = "fest";
        else if (AgentText.ContainsAny(text, "fika", "lördag", "lordag", "mys", "kväll", "kvall"))
            intent.Occasion = "fika";
        else if (AgentText.ContainsAny(text, "sommar", "picknick", "strand", "båt", "bat", "ute"))
            intent.Occasion = "sommar";
        else if (AgentText.ContainsAny(text, "barn", "kids", "familj"))
            intent.Occasion = "familj";
        else if (AgentText.ContainsAny(text, "romantisk", "date", "tvåsamt", "tvasamt"))
            intent.Occasion = "romantisk";
        else if (AgentText.ContainsAny(text, "present", "gåva", "gava", "presentkort"))
            intent.Occasion = "present";

        foreach (var (key, words) in FlavorMap)
        {
            if (AgentText.ContainsAny(text, words))
                intent.FlavorHints.Add(key);
        }

        if (AgentText.ContainsAny(text, "söt", "sot", "sött", "dessert"))
            intent.WantSweet = true;
        if (AgentText.ContainsAny(text, "syra", "syrlig", "frisk", "fräsch", "frasch"))
            intent.WantFresh = true;
        if (AgentText.ContainsAny(text, "mörk", "mork", "vuxen", "elegant", "premium"))
            intent.WantBold = true;
        if (AgentText.ContainsAny(text, "mild", "mjuk", "enkel", "barnvänlig", "barnvanlig"))
            intent.WantMild = true;

        return intent;
    }

    public static bool HasDietaryOrOccasionSignal(string message)
    {
        var intent = Parse(message, history: null);
        return intent.PreferVegan
            || intent.ExcludeNuts
            || intent.PreferLactoseFree
            || intent.PreferGlutenFree
            || intent.Occasion is not null;
    }
}
