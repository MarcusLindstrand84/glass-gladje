using System.Security.Claims;
using FluentValidation.Results;
using Microsoft.AspNetCore.Mvc;

namespace Glassgladje.Api.Controllers;

public abstract class ApiControllerBase : ControllerBase
{
    protected string? GetUserId() =>
        User.FindFirstValue(ClaimTypes.NameIdentifier)
        ?? User.FindFirstValue("sub");

    protected ActionResult ValidationFailed(ValidationResult result) =>
        BadRequest(new { errors = result.Errors.Select(e => e.ErrorMessage) });

    protected ActionResult BadRequestMessage(string message) =>
        BadRequest(new { message });

    protected ActionResult UnauthorizedMessage(string message) =>
        Unauthorized(new { message });
}
