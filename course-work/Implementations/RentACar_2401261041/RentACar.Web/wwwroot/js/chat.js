// AI чат асистент – изпраща историята на разговора към /Chat/Ask и показва отговора.
(function () {
    const panel = document.getElementById("chatPanel");
    const toggle = document.getElementById("chatToggle");
    if (!panel || !toggle) return;

    const closeBtn = document.getElementById("chatClose");
    const box = document.getElementById("chatMessages");
    const form = document.getElementById("chatForm");
    const input = document.getElementById("chatInput");
    const sendBtn = document.getElementById("chatSend");
    const token = form.querySelector('input[name="__RequestVerificationToken"]').value;

    const history = []; // [{ role: "user" | "assistant", content: "..." }]
    let greeted = false;

    function escapeHtml(text) {
        return text.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    }

    // [[ID|Име]] → линк към колата, **текст** → удебелен, нов ред → <br>
    function format(text) {
        return escapeHtml(text)
            .replace(/\[\[(\d+)\|([^\]]+)\]\]/g, '<a href="/Cars/Details/$1" class="fw-semibold">🚗 $2</a>')
            .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
            .replace(/\n/g, "<br>");
    }

    function addMessage(role, text, extraClass) {
        const div = document.createElement("div");
        div.className = "chat-msg chat-" + role + (extraClass ? " " + extraClass : "");
        div.innerHTML = role === "assistant" ? format(text) : escapeHtml(text);
        box.appendChild(div);
        box.scrollTop = box.scrollHeight;
        return div;
    }

    function open() {
        panel.classList.remove("d-none");
        toggle.classList.add("d-none");
        if (!greeted) {
            addMessage("assistant", "Здравейте! 👋 Аз съм AI асистентът на RentACar.\nКажете ми за колко души ви трябва кола, за какво пътуване, за кои дати и какъв е бюджетът – и ще ви предложа подходящи автомобили.");
            greeted = true;
        }
        input.focus();
    }

    function close() {
        panel.classList.add("d-none");
        toggle.classList.remove("d-none");
    }

    toggle.addEventListener("click", open);
    closeBtn.addEventListener("click", close);

    form.addEventListener("submit", async function (e) {
        e.preventDefault();
        const text = input.value.trim();
        if (!text) return;

        input.value = "";
        addMessage("user", text);
        history.push({ role: "user", content: text });

        input.disabled = true;
        sendBtn.disabled = true;
        const typing = addMessage("assistant", "Мисля…", "chat-typing");

        try {
            const response = await fetch("/Chat/Ask", {
                method: "POST",
                headers: { "Content-Type": "application/json", "RequestVerificationToken": token },
                body: JSON.stringify({ messages: history })
            });
            const data = await response.json();
            typing.remove();

            if (data.error) {
                history.pop(); // не пазим въпроса, на който няма отговор
                addMessage("assistant", "⚠️ " + data.reply, "chat-error");
            } else {
                history.push({ role: "assistant", content: data.reply });
                addMessage("assistant", data.reply);
            }
        } catch (err) {
            typing.remove();
            history.pop();
            addMessage("assistant", "⚠️ Възникна грешка при връзката. Опитайте отново.", "chat-error");
        } finally {
            input.disabled = false;
            sendBtn.disabled = false;
            input.focus();
        }
    });
})();
