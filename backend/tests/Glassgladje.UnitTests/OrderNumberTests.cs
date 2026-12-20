using Glassgladje.Application.Common;

namespace Glassgladje.UnitTests;

public class OrderNumberTests
{
    [Theory]
    [InlineData("GG-20260715-1234", true)]
    [InlineData("GG-20260101-9999", true)]
    [InlineData("invalid", false)]
    [InlineData("", false)]
    public void Order_number_pattern(string value, bool expected)
    {
        Assert.Equal(expected, OrderNumbers.IsValid(value));
    }

    [Fact]
    public void Create_uses_date_and_suffix()
    {
        var number = OrderNumbers.Create(new DateTime(2026, 7, 15, 0, 0, 0, DateTimeKind.Utc), 1234);
        Assert.Equal("GG-20260715-1234", number);
        Assert.True(OrderNumbers.IsValid(number));
    }
}
