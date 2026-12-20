using Glassgladje.Application.DTOs;
using Glassgladje.Application.Interfaces;
using Glassgladje.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Glassgladje.Application.Agent;

/// <summary>
/// Glassglädje smakexpert – katalogmedveten konsultation med varm svensk persona.
/// Fungera offline (utan LLM) via intent/scoring mot sortimentet; TTS via ITextToSpeechService.
/// </summary>
public class ElevenAgentService(IApplicationDbContext db, ITextToSpeechService tts) : IElevenAgentService
{
    public const string PersonaName = "Smakrådgivare";

    public async Task<AgentChatResponse> ChatAsync(AgentChatRequest request, CancellationToken ct = default)
    {
        var message = (request.Message ?? string.Empty).Trim();
        if (string.IsNullOrWhiteSpace(message))
        {
            throw new InvalidOperationException("Skriv eller säg något så hjälper jag dig gärna.");
        }

        if (message.Length > 2000)
        {
            throw new InvalidOperationException("Meddelandet är för långt. Försök korta ner det lite.");
        }

        var products = await db.Products
            .AsNoTracking()
            .Include(p => p.Variants.Where(v => v.IsActive))
            .Include(p => p.DietaryTags)
            .Where(p => p.IsActive)
            .OrderBy(p => p.SortOrder)
            .ToListAsync(ct);

        var intent = AgentIntentParser.Parse(message, request.History);
        var scored = AgentProductScorer.Score(products, intent)
            .Where(s => s.Score > 0)
            .OrderByDescending(s => s.Score)
            .Take(3)
            .ToList();

        if (scored.Count == 0)
        {
            scored = products
                .Select(p => new ScoredProduct(p, 1, "En omtyckt klassiker i vårt sortiment."))
                .Take(3)
                .ToList();
        }

        var recommendations = scored.Select(ToRecommendation).ToList();
        var reply = AgentReplyBuilder.Build(message, intent, recommendations, products);

        string? audioB64 = null;
        string? contentType = null;
        var speechAvailable = false;

        if (request.IncludeSpeech && tts.IsConfigured)
        {
            var speakText = AgentReplyBuilder.TruncateForSpeech(reply, 500);
            var audio = await tts.SynthesizeAsync(speakText, ct);
            if (audio is { } a)
            {
                speechAvailable = true;
                audioB64 = Convert.ToBase64String(a.Audio);
                contentType = a.ContentType;
            }
        }

        return new AgentChatResponse(
            reply,
            recommendations,
            speechAvailable,
            audioB64,
            contentType,
            PersonaName);
    }

    private static AgentProductRecommendation ToRecommendation(ScoredProduct scored)
    {
        var variant = PickSuggestedVariant(scored.Product);
        return new AgentProductRecommendation(
            scored.Product.Id,
            scored.Product.Slug,
            scored.Product.NameSv,
            scored.Product.ShortDescriptionSv,
            scored.Reason,
            variant?.PriceSekInclVat ?? 0,
            scored.Product.DietaryTags.Select(t => t.Tag.ToString()).ToList(),
            variant?.Id,
            variant is null ? null : $"{variant.Size} · {variant.Format}");
    }

    private static ProductVariant? PickSuggestedVariant(Product product) =>
        product.Variants
            .Where(v => v.IsActive && v.StockQty > 0)
            .OrderBy(v => v.PriceSekInclVat)
            .FirstOrDefault()
        ?? product.Variants.OrderBy(v => v.PriceSekInclVat).FirstOrDefault();
}
