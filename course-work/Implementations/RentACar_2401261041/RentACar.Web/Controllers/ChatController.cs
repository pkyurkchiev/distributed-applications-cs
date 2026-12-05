using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RentACar.Web.Services;
using RentACar.Web.ViewModels;

namespace RentACar.Web.Controllers;

/// <summary>
/// AI чат асистент (Claude API). Достъпен за влезли потребители,
/// за да не може анонимно да се харчи кредитът на API ключа.
/// </summary>
[Authorize]
public class ChatController : Controller
{
    private const int MaxHistory = 10;
    private const int MaxMessageLength = 1000;

    private readonly AiAssistantService _ai;

    public ChatController(AiAssistantService ai) => _ai = ai;

    // POST /Chat/Ask  (JSON: { messages: [ { role, content }, ... ] })
    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Ask([FromBody] ChatRequest? request, CancellationToken ct)
    {
        if (!_ai.IsConfigured)
            return Json(new { reply = "AI асистентът още не е настроен (липсва API ключ).", error = true });

        // Почистваме историята: само user/assistant, ограничена дължина, последните N съобщения
        var messages = (request?.Messages ?? new List<ChatMessageDto>())
            .Where(m => (m.Role == "user" || m.Role == "assistant") && !string.IsNullOrWhiteSpace(m.Content))
            .Select(m => new ChatMessageDto
            {
                Role = m.Role,
                Content = m.Content.Length > MaxMessageLength ? m.Content[..MaxMessageLength] : m.Content.Trim()
            })
            .TakeLast(MaxHistory)
            .ToList();

        // Разговорът трябва да започва и да завършва със съобщение от потребителя
        while (messages.Count > 0 && messages[0].Role != "user")
            messages.RemoveAt(0);

        if (messages.Count == 0 || messages[^1].Role != "user")
            return BadRequest(new { reply = "Празно съобщение.", error = true });

        try
        {
            var reply = await _ai.AskAsync(messages, ct);
            return Json(new { reply });
        }
        catch (AiAssistantException ex)
        {
            return Json(new { reply = ex.Message, error = true });
        }
    }
}
