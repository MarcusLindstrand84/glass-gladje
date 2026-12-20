using Glassgladje.Application.Common;
using Glassgladje.Domain.Entities;
using Glassgladje.Domain.Enums;

namespace Glassgladje.Application.Agent;

internal sealed record ScoredProduct(Product Product, int Score, string Reason);

internal static class AgentProductScorer
{
    public static List<ScoredProduct> Score(List<Product> products, AgentIntent intent)
    {
        var results = new List<ScoredProduct>();

        foreach (var p in products)
        {
            var tags = p.DietaryTags.Select(t => t.Tag).ToHashSet();
            var allergens = p.Variants
                .SelectMany(v => JsonStringList.DeserializeOrEmpty(v.AllergensJson))
                .Select(a => a.ToLowerInvariant())
                .ToHashSet();

            if (intent.ExcludeNuts && (tags.Contains(DietaryTag.Notter) || allergens.Any(a => a.Contains("nöt"))))
                continue;
            if (intent.ExcludeEgg && allergens.Any(a => a.Contains("ägg") || a.Contains("agg")))
                continue;
            if (intent.PreferVegan && !tags.Contains(DietaryTag.Vegan))
                continue;
            if (intent.PreferLactoseFree && !tags.Contains(DietaryTag.Laktosfri) && !tags.Contains(DietaryTag.Vegan))
            {
                if (intent.PreferLactoseFree)
                    continue;
            }
            if (intent.PreferGlutenFree && allergens.Any(a => a.Contains("gluten")))
                continue;

            var score = 0;
            var reasons = new List<string>();
            var name = p.NameSv.ToLowerInvariant();
            var desc = (p.DescriptionSv + " " + p.ShortDescriptionSv).ToLowerInvariant();

            foreach (var hint in intent.FlavorHints)
            {
                if (name.Contains(hint) || desc.Contains(hint) || p.Slug.Contains(hint))
                {
                    score += 10;
                    reasons.Add($"Matchar din önskan om {hint}.");
                }
            }

            switch (intent.Occasion)
            {
                case "fest":
                    if (AgentText.ContainsAny(name + desc, "hallon", "pistage", "choklad", "karamell", "fest"))
                    {
                        score += 5;
                        reasons.Add("Lyfter en festmiddag utan ansträngning.");
                    }
                    break;
                case "fika":
                    if (AgentText.ContainsAny(name + desc, "kanel", "vanilj", "karamell", "fika"))
                    {
                        score += 5;
                        reasons.Add("Perfekt till lördagsfika och mys.");
                    }
                    break;
                case "sommar":
                    if (AgentText.ContainsAny(name + desc, "jordgubb", "citron", "blåbär", "blabar", "kokos", "lime", "hallon"))
                    {
                        score += 5;
                        reasons.Add("Svalt och somrigt i varje sked.");
                    }
                    break;
                case "familj":
                    if (AgentText.ContainsAny(name + desc, "vanilj", "jordgubb", "choklad") && !AgentText.ContainsAny(name, "lakrits", "salt"))
                    {
                        score += 4;
                        reasons.Add("En trygg favorit som brukar falla alla i smaken.");
                    }
                    break;
                case "romantisk":
                    if (AgentText.ContainsAny(name + desc, "choklad", "hallon", "honung", "pistage"))
                    {
                        score += 5;
                        reasons.Add("Elegant och lite lyxig – fin till tvåsamheten.");
                    }
                    break;
                case "present":
                    score += 2;
                    reasons.Add("Fungerar fint som en omtänksam present.");
                    break;
            }

            if (intent.WantFresh && AgentText.ContainsAny(name + desc, "citron", "lime", "hallon", "jordgubb", "blåbär", "blabar", "syra"))
            {
                score += 3;
                reasons.Add("Frisk och syrlig karaktär.");
            }
            if (intent.WantSweet && AgentText.ContainsAny(name + desc, "karamell", "vanilj", "honung", "choklad"))
            {
                score += 3;
                reasons.Add("Mjuk sötma utan att bli barnslig.");
            }
            if (intent.WantBold && AgentText.ContainsAny(name + desc, "choklad", "lakrits", "pistage", "70"))
            {
                score += 3;
                reasons.Add("Tydlig, vuxen smakprofil.");
            }
            if (intent.WantMild && AgentText.ContainsAny(name + desc, "vanilj", "jordgubb", "kokos"))
            {
                score += 3;
                reasons.Add("Mild och välkomnande.");
            }

            if (intent.PreferVegan && tags.Contains(DietaryTag.Vegan))
            {
                score += 6;
                reasons.Add("Helt växtbaserad – utan kompromiss i krämigheten.");
            }
            if (intent.PreferLactoseFree && (tags.Contains(DietaryTag.Laktosfri) || tags.Contains(DietaryTag.Vegan)))
            {
                score += 4;
                reasons.Add("Laktosfri så du kan njuta tryggt.");
            }
            if (intent.PreferGlutenFree && tags.Contains(DietaryTag.Glutenfri))
            {
                score += 2;
            }

            if (p.Variants.Any(v => v.IsActive && v.StockQty > 0))
                score += 1;
            else
                score -= 5;

            if (score > 0)
            {
                var reason = reasons.FirstOrDefault()
                    ?? p.ShortDescriptionSv;
                results.Add(new ScoredProduct(p, score, reason));
            }
        }

        return results;
    }
}
