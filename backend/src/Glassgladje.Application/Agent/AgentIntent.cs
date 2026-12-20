namespace Glassgladje.Application.Agent;

public sealed class AgentIntent
{
    public bool ExcludeNuts { get; set; }
    public bool ExcludeEgg { get; set; }
    public bool PreferVegan { get; set; }
    public bool PreferLactoseFree { get; set; }
    public bool PreferGlutenFree { get; set; }
    public string? Occasion { get; set; }
    public List<string> FlavorHints { get; } = [];
    public bool WantSweet { get; set; }
    public bool WantFresh { get; set; }
    public bool WantBold { get; set; }
    public bool WantMild { get; set; }
}
