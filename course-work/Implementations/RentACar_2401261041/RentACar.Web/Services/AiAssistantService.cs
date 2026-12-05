using System.Globalization;
using System.Net;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using RentACar.Web.Data;
using RentACar.Web.ViewModels;

namespace RentACar.Web.Services;

/// <summary>Грешка, която може да се покаже директно на потребителя в чата.</summary>
public class AiAssistantException : Exception
{
    public AiAssistantException(string message) : base(message) { }
}

/// <summary>
/// AI асистент за избор на кола. Изпраща разговора към AI модел, като добавя
/// в системните инструкции РЕАЛНИТЕ коли от базата данни.
/// Поддържа два доставчика:
///   • Groq (безплатен, OpenAI-съвместим API) – ако е зададен Groq:ApiKey
///   • Claude API (Anthropic, платен)       – ако е зададен Anthropic:ApiKey
/// </summary>
public class AiAssistantService
{
    private const string AnthropicUrl = "https://api.anthropic.com/v1/messages";
    private const string AnthropicVersion = "2023-06-01";
    private const string GroqUrl = "https://api.groq.com/openai/v1/chat/completions";

    private readonly HttpClient _http;
    private readonly IConfiguration _config;
    private readonly ApplicationDbContext _db;
    private readonly ILogger<AiAssistantService> _logger;

    public AiAssistantService(HttpClient http, IConfiguration config, ApplicationDbContext db, ILogger<AiAssistantService> logger)
    {
        _http = http;
        _config = config;
        _db = db;
        _logger = logger;
    }

    private string? GroqKey => _config["Groq:ApiKey"];
    private string? AnthropicKey => _config["Anthropic:ApiKey"];

    public bool IsConfigured => !string.IsNullOrWhiteSpace(GroqKey) || !string.IsNullOrWhiteSpace(AnthropicKey);

    public async Task<string> AskAsync(IReadOnlyList<ChatMessageDto> history, CancellationToken ct = default)
    {
        if (!IsConfigured)
            throw new AiAssistantException("AI асистентът още не е настроен (липсва API ключ).");

        // Истинските ключове съдържат само латински букви, цифри, "_" и "-".
        // Ако има кирилица или интервали, най-вероятно в настройките е останал примерен текст.
        var activeKey = !string.IsNullOrWhiteSpace(GroqKey) ? GroqKey! : AnthropicKey!;
        if (activeKey.Any(c => c > 127 || char.IsWhiteSpace(c)))
            throw new AiAssistantException("API ключът в настройките е невалиден – съдържа кирилица или интервали. Поставете истинския ключ (напр. gsk_...).");

        var systemPrompt = await BuildSystemPromptAsync(ct);

        // Groq е с приоритет, защото е безплатен
        return !string.IsNullOrWhiteSpace(GroqKey)
            ? await AskGroqAsync(systemPrompt, history, ct)
            : await AskAnthropicAsync(systemPrompt, history, ct);
    }

    // ---------- Groq (OpenAI-съвместим Chat Completions API) ----------
    private async Task<string> AskGroqAsync(string systemPrompt, IReadOnlyList<ChatMessageDto> history, CancellationToken ct)
    {
        var model = _config["Groq:Model"];
        if (string.IsNullOrWhiteSpace(model)) model = "openai/gpt-oss-120b";

        var messages = new List<object> { new { role = "system", content = systemPrompt } };
        messages.AddRange(history.Select(m => new { role = m.Role, content = m.Content }));

        var payload = new
        {
            model,
            messages,
            temperature = 0.4,
            max_completion_tokens = 1500,
            reasoning_effort = "low"
        };

        using var request = new HttpRequestMessage(HttpMethod.Post, GroqUrl)
        {
            Content = JsonContent.Create(payload)
        };
        request.Headers.Add("Authorization", "Bearer " + GroqKey);

        var body = await SendAsync(request, ct);

        using var doc = JsonDocument.Parse(body);
        var text = doc.RootElement.GetProperty("choices")[0].GetProperty("message").GetProperty("content").GetString();
        return string.IsNullOrWhiteSpace(text) ? NoAnswer : text.Trim();
    }

    // ---------- Claude API (Anthropic Messages API) ----------
    private async Task<string> AskAnthropicAsync(string systemPrompt, IReadOnlyList<ChatMessageDto> history, CancellationToken ct)
    {
        var model = _config["Anthropic:Model"];
        if (string.IsNullOrWhiteSpace(model)) model = "claude-haiku-5-5";

        var payload = new
        {
            model,
            max_tokens = 700,
            system = systemPrompt,
            messages = history.Select(m => new { role = m.Role, content = m.Content })
        };

        using var request = new HttpRequestMessage(HttpMethod.Post, AnthropicUrl)
        {
            Content = JsonContent.Create(payload)
        };
        request.Headers.Add("x-api-key", AnthropicKey);
        request.Headers.Add("anthropic-version", AnthropicVersion);

        var body = await SendAsync(request, ct);

        using var doc = JsonDocument.Parse(body);
        var text = new StringBuilder();
        foreach (var block in doc.RootElement.GetProperty("content").EnumerateArray())
        {
            if (block.GetProperty("type").GetString() == "text")
                text.Append(block.GetProperty("text").GetString());
        }

        return text.Length > 0 ? text.ToString().Trim() : NoAnswer;
    }

    private const string NoAnswer = "Нямам отговор в момента. Опитайте да зададете въпроса по друг начин.";

    /// <summary>Изпраща заявката и превръща HTTP грешките в разбираеми съобщения.</summary>
    private async Task<string> SendAsync(HttpRequestMessage request, CancellationToken ct)
    {
        HttpResponseMessage response;
        try
        {
            response = await _http.SendAsync(request, ct);
        }
        catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException)
        {
            _logger.LogWarning(ex, "Неуспешна връзка с AI API");
            throw new AiAssistantException("Няма връзка с AI услугата. Опитайте отново след малко.");
        }

        using (response)
        {
            var body = await response.Content.ReadAsStringAsync(ct);

            if (!response.IsSuccessStatusCode)
            {
                _logger.LogWarning("AI API върна {Status}: {Body}", (int)response.StatusCode, body);
                throw new AiAssistantException(response.StatusCode switch
                {
                    HttpStatusCode.Unauthorized => "Невалиден API ключ за AI асистента.",
                    HttpStatusCode.TooManyRequests => "Достигнат е лимитът на заявки. Изчакайте малко и опитайте пак.",
                    _ when body.Contains("credit", StringComparison.OrdinalIgnoreCase) => "Няма достатъчно кредит в AI акаунта.",
                    _ => "AI асистентът временно не отговаря. Опитайте отново."
                });
            }

            return body;
        }
    }

    /// <summary>
    /// Системните инструкции: роля, правила и актуалният автопарк от базата.
    /// </summary>
    private async Task<string> BuildSystemPromptAsync(CancellationToken ct)
    {
        var today = DateTime.Today;
        var horizon = today.AddDays(60);

        var cars = await _db.Cars
            .Include(c => c.Category)
            .Where(c => c.IsAvailable && (c.Category == null || c.Category.IsActive))
            .OrderBy(c => c.PricePerDay)
            .AsNoTracking()
            .ToListAsync(ct);

        var busy = await _db.Reservations
            .Where(r => r.Status != ReservationRules.Cancelled && r.EndDate >= today && r.StartDate <= horizon)
            .Select(r => new { r.CarId, r.StartDate, r.EndDate })
            .AsNoTracking()
            .ToListAsync(ct);

        var bg = CultureInfo.InvariantCulture;
        var sb = new StringBuilder();

        sb.AppendLine("Ти си „RentACar асистент“ – приятелски AI консултант на българска фирма за коли под наем.");
        sb.AppendLine($"Днес е {today:dd.MM.yyyy}. Цените са в евро (€) на ден.");
        sb.AppendLine();
        sb.AppendLine("ПРАВИЛА:");
        sb.AppendLine("- Отговаряй на български, кратко и ясно (до около 120 думи).");
        sb.AppendLine("- Препоръчвай САМО коли от списъка по-долу. Не измисляй коли, цени или услуги.");
        sb.AppendLine("- Когато споменаваш кола, пиши я ТОЧНО във формат [[ID|Марка Модел]], напр. [[3|Toyota Yaris]] – сайтът я превръща в линк.");
        sb.AppendLine("- Препоръчвай 1–3 коли и обяснявай накратко защо пасват (места, гориво, цена, багаж).");
        sb.AppendLine("- Ако клиентът даде дати, изчисли приблизителната цена: цена на ден × брой дни (отстъпките за VIP клиенти се смятат при резервацията).");
        sb.AppendLine("- Ако колата е заета за датите на клиента, кажи го и предложи друга.");
        sb.AppendLine("- Как се резервира: отваря се колата → „Резервирай“ → избират се дати → администратор потвърждава заявката.");
        sb.AppendLine("- Не използвай таблици или заглавия. Може **удебелен текст** и нови редове.");
        sb.AppendLine("- На въпроси извън наема на коли учтиво върни разговора към избора на автомобил.");
        sb.AppendLine();
        sb.AppendLine("НАЛИЧНИ КОЛИ (ID | кола | категория | места | гориво | цена/ден | депозит | пробег | заети периоди):");

        foreach (var car in cars)
        {
            var periods = busy
                .Where(b => b.CarId == car.Id)
                .OrderBy(b => b.StartDate)
                .Select(b => $"{b.StartDate:dd.MM}–{b.EndDate:dd.MM}")
                .ToList();

            sb.Append(car.Id).Append(" | ")
              .Append($"{car.Brand} {car.Model} ({car.Year})").Append(" | ")
              .Append(car.Category?.Name ?? "—").Append(" | ")
              .Append(car.Category?.SeatsCount.ToString(bg) ?? "?").Append(" места | ")
              .Append(car.FuelType).Append(" | ")
              .Append(car.PricePerDay.ToString("0.00", bg)).Append(" € | ")
              .Append(car.Category?.DepositAmount.ToString("0", bg) ?? "?").Append(" € | ")
              .Append(car.Mileage.ToString(bg)).Append(" км | ")
              .AppendLine(periods.Count == 0 ? "свободна" : "заета: " + string.Join(", ", periods));
        }

        if (cars.Count == 0)
            sb.AppendLine("(В момента няма налични коли.)");

        return sb.ToString();
    }
}
