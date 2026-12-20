using Glassgladje.Application.Agent;

namespace Glassgladje.UnitTests;

public class AgentIntentHintsTests
{
    [Theory]
    [InlineData("vegansk fest", true)]
    [InlineData("utan nötter till fika", true)]
    [InlineData("hej", false)]
    public void Dietary_or_occasion_keywords_detectable(string message, bool expectSignal)
    {
        Assert.Equal(expectSignal, AgentIntentParser.HasDietaryOrOccasionSignal(message));
    }

    [Fact]
    public void Parse_detects_vegan_and_nuts()
    {
        var intent = AgentIntentParser.Parse("vegansk utan nötter", history: null);
        Assert.True(intent.PreferVegan);
        Assert.True(intent.ExcludeNuts);
    }
}
