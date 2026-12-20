using System.Text;
using System.Text.RegularExpressions;
using Glassgladje.Application.DTOs;
using Glassgladje.Domain.Entities;

namespace Glassgladje.Application.Agent;

internal static partial class AgentReplyBuilder
{
    public static string Build(
        string userMessage,
        AgentIntent intent,
        List<AgentProductRecommendation> recs,
        List<Product> allProducts)
    {
        if (IsGreetingOnly(userMessage))
        {
            return
                "Hej och välkommen till Glassglädje! Jag är din personliga smakrådgivare.\n\n" +
                "Berätta gärna om tillfälle, favoritsmaker eller allergier, så plockar jag fram 1–3 smaker som passar dig.\n\n" +
                $"Just nu har vi {allProducts.Count} smaker i sortimentet, från Solmogen Jordgubb till Honung & Timjan.\n\n" +
                "Vad har du för humör idag?";
        }

        var sb = new StringBuilder();
        sb.AppendLine("Vilken glädje att du frågar! Jag är din smakrådgivare hos Glassglädje.");
        sb.AppendLine();

        if (intent.ExcludeNuts)
            sb.AppendLine("Jag tar hänsyn till att du vill undvika nötter.");
        if (intent.PreferVegan)
            sb.AppendLine("Jag utgår från växtbaserade alternativ.");
        if (intent.PreferLactoseFree && !intent.PreferVegan)
            sb.AppendLine("Jag prioriterar laktosfria smaker.");
        if (intent.PreferGlutenFree)
            sb.AppendLine("Jag håller mig till glutenfria alternativ så långt det går.");

        if (!string.IsNullOrEmpty(intent.Occasion))
        {
            sb.AppendLine(intent.Occasion switch
            {
                "fest" => "Till fest vill vi ha något som känns generöst och minnesvärt.",
                "fika" => "Till fika passar en smak som doftar hem och lördag.",
                "sommar" => "För sommaren gillar jag friska, ljusa toner.",
                "familj" => "För familjen väljer jag gärna trygga favoriter.",
                "romantisk" => "För en mer intim stund – något elegant och lite lyxigt.",
                "present" => "Som present ska det kännas omtänksamt och lite extra.",
                _ => ""
            });
        }

        sb.AppendLine();
        sb.AppendLine("Här är mina förslag åt dig:");
        sb.AppendLine();

        for (var i = 0; i < recs.Count; i++)
        {
            var r = recs[i];
            sb.AppendLine($"{i + 1}. **{r.NameSv}** – {r.ReasonSv}");
            sb.AppendLine($"   Från {r.FromPriceSekInclVat:0} kr inkl. moms.");
        }

        sb.AppendLine();
        sb.AppendLine("Vill du att jag smalnar av ytterligare – till exempel mer syra, mer sötma, eller något helt veganskt? Berätta bara.");
        sb.AppendLine();
        sb.Append("Glädje du kan smaka. 🍦");

        return sb.ToString();
    }

    public static string TruncateForSpeech(string text, int maxLen)
    {
        var plain = text.Replace("**", "").Replace("\r", "");
        if (plain.Length <= maxLen) return plain;
        return plain[..maxLen].TrimEnd() + "…";
    }

    private static bool IsGreetingOnly(string message)
    {
        var t = message.Trim().ToLowerInvariant();
        t = TrailingPunctuation().Replace(t, "");
        return t is "hej" or "hejsan" or "hallå" or "halla" or "hi" or "hello" or "tjena" or "god dag" or "goddag";
    }

    [GeneratedRegex(@"[!?.]+$")]
    private static partial Regex TrailingPunctuation();
}
