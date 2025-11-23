// app.js — final Tron Ares Edition
window.addEventListener("DOMContentLoaded", () => {

  const chatWindow = document.getElementById("chatWindow");
  const chatForm = document.getElementById("chatForm");
  const promptInput = document.getElementById("promptInput");
  const sendBtn = document.getElementById("sendBtn");
  const streamIndicator = document.getElementById("streamIndicator");
  const newChatBtn = document.getElementById("newChatBtn");
  const clearBtn = document.getElementById("clearBtn");
  const convList = document.getElementById("conversations");

  let isGenerating = false;
  let conversations = [];
  let activeConversationId = null;

  // —————————————————————————————
  // UID
  // —————————————————————————————
  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2,6);
  }

  // —————————————————————————————
  // Локальное время компьютера
  // —————————————————————————————
  function formatDateIso(isoString) {
    try {
      if (!isoString) return "";

      let normalized = isoString.replace(" ", "T");

      if (
        !normalized.endsWith("Z") &&
        !/[+-]\d\d:\d\d$/.test(normalized)
      ) {
        normalized += "Z";
      }

      const d = new Date(normalized);
      if (isNaN(d.getTime())) return isoString;

      return d.toLocaleString(); // локальное время пользователя
    } catch {
      return isoString;
    }
  }

  // —————————————————————————————
  // Переключатель кнопки ▶ / ■
  // —————————————————————————————
  function updateSendButton() {
    sendBtn.classList.toggle("stop-mode", isGenerating);
    sendBtn.textContent = isGenerating ? "■" : "▶";
  }

  // —————————————————————————————
  // Добавить сообщение
  // —————————————————————————————
  function appendMessage(role, text) {
    const msg = document.createElement("div");
    msg.className = `chat-msg ${role}`;

    const avatar = document.createElement("div");
    avatar.className = `avatar ${role}`;
    avatar.textContent = role === "user" ? "●" : "AI";

    const bubble = document.createElement("div");
    bubble.className = "bubble";
    bubble.textContent = text;

    msg.appendChild(avatar);
    msg.appendChild(bubble);

    chatWindow.appendChild(msg);
    chatWindow.scrollTop = chatWindow.scrollHeight;

    return bubble;
  }

  // —————————————————————————————
  // Рендер активного чата
  // —————————————————————————————
  function renderConversation() {
    chatWindow.innerHTML = "";

    const conv = conversations.find(c => c.id === activeConversationId);

    if (!conv || conv.messages.length === 0) {
      chatWindow.innerHTML =
        `<div class="placeholder">
           <h2>Готов к новым диалогам</h2>
           <p>Напишите сообщение или создайте новый чат.</p>
         </div>`;
      return;
    }

    conv.messages.forEach(m => appendMessage(m.role, m.text));
  }

  // —————————————————————————————
  // Рендер списка чатов
  // —————————————————————————————
  function renderConversationList() {
    convList.innerHTML = "";
    conversations.forEach(c => {
      const item = document.createElement("div");
      item.className = `conv-item ${c.id === activeConversationId ? "active" : ""}`;
      item.textContent = c.title;
      item.onclick = () => {
        activeConversationId = c.id;
        renderConversationList();
        renderConversation();
      };
      convList.appendChild(item);
    });
  }

  // —————————————————————————————
  // Новый чат
  // —————————————————————————————
  function createConversation() {
    const id = uid();
    const conv = { id, title: "Новый чат", messages: [] };
    conversations.unshift(conv);
    activeConversationId = id;
    renderConversationList();
    renderConversation();
  }

  // —————————————————————————————
  // Загрузка статистики + логов
  // —————————————————————————————
  async function loadStats() {
    const stats = await fetchStats();
    document.getElementById("statRequests").textContent =
      stats.total_requests ?? 0;
    document.getElementById("statChars").textContent =
      stats.total_answer_chars ?? 0;

    const logs = await fetchLogs(50);
    const list = document.getElementById("logsList");

    list.innerHTML = "";
    logs.items.forEach(l => {
      const li = document.createElement("li");
      li.innerHTML =
        `<b>${formatDateIso(l.started_at)}</b><br>
         Q: ${l.prompt}<br>
         A: ${l.answer.slice(0,140)}...`;
      list.appendChild(li);
    });
  }

  // —————————————————————————————
  // Отправка формы
  // —————————————————————————————
  chatForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    // STOP (если идёт генерация)
    if (isGenerating) {
      stopStream();
      isGenerating = false;
      updateSendButton();
      streamIndicator.classList.add("hidden");
      return;
    }

    const prompt = promptInput.value.trim();
    if (!prompt) return;

    if (!activeConversationId) createConversation();

    const conv = conversations.find(c => c.id === activeConversationId);

    // Сообщение пользователя
    conv.messages.push({ role: "user", text: prompt });
    appendMessage("user", prompt);

    // Название чата = первое сообщение
    if (conv.messages.length === 1) {
      let t = prompt;
      if (t.length > 32) t = t.slice(0,32) + "…";
      conv.title = t;
      renderConversationList();
    }

    // Пустое ассистент-сообщение
    const aiBubble = appendMessage("assistant", "");
    conv.messages.push({ role: "assistant", text: "" });

    promptInput.value = "";
    promptInput.style.height = "auto";

    isGenerating = true;
    updateSendButton();
    streamIndicator.classList.remove("hidden");

    // ——————————————————————————
    // STREAM
    // ——————————————————————————
    await streamChat(prompt, {
      onChunk: (chunk) => {
        aiBubble.textContent += chunk;
        conv.messages[conv.messages.length - 1].text += chunk;
        chatWindow.scrollTop = chatWindow.scrollHeight;
      },
      onDone: async () => {
        isGenerating = false;
        updateSendButton();
        streamIndicator.classList.add("hidden");
        await loadStats();
      },
      onError: () => {
        isGenerating = false;
        updateSendButton();
        streamIndicator.classList.add("hidden");
      }
    });
  });

  // —————————————————————————————
  // Новый чат
  // —————————————————————————————
  newChatBtn.addEventListener("click", () => createConversation());

  // —————————————————————————————
  // Очистить чат
  // —————————————————————————————
  clearBtn.addEventListener("click", () => {
    const conv = conversations.find(c => c.id === activeConversationId);
    if (conv) {
      conv.messages = [];
      renderConversation();
    }
  });

  // —————————————————————————————
  // Ctrl+Enter → отправка
  // —————————————————————————————
  promptInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      chatForm.requestSubmit();
    }
  });

  // —————————————————————————————
  // Auto-resize текстового поля
  // —————————————————————————————
  promptInput.addEventListener("input", () => {
    promptInput.style.height = "auto";
    promptInput.style.height = (promptInput.scrollHeight) + "px";
  });

  // Инициализация
  createConversation();
  loadStats();
});
