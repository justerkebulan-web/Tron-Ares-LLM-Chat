let currentAbortController = null;
const API_BASE = "http://127.0.0.1:8000";

async function streamChat(prompt, callbacks = {}) {
  const { onChunk, onDone, onError, onStart } = callbacks;
  try {
    onStart?.();
    currentAbortController = new AbortController();

    const res = await fetch(`${API_BASE}/api/chat/stream`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt }),
      signal: currentAbortController.signal,
    });

    if (!res.ok) {
      const text = await res.text().catch(()=>"");
      throw new Error(`Server ${res.status}: ${text}`);
    }

    if (!res.body) throw new Error("No response body");

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let full = "";

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value, { stream: true });
      full += chunk;
      onChunk?.(chunk);
    }

    onDone?.(full);
  } catch (err) {
    if (err.name === "AbortError") {
      onError?.({ stopped: true });
      return;
    }
    onError?.(err);
  } finally {
    currentAbortController = null;
  }
}

function stopStream() {
  if (currentAbortController) {
    currentAbortController.abort();
    currentAbortController = null;
  }
}

async function fetchStats() {
  try {
    const r = await fetch(`${API_BASE}/api/stats`);
    if (!r.ok) return { total_requests: 0, total_answer_chars: 0 };
    return await r.json();
  } catch {
    return { total_requests: 0, total_answer_chars: 0 };
  }
}

async function fetchLogs(limit = 10) {
  try {
    const r = await fetch(`${API_BASE}/api/logs?limit=${limit}`);
    if (!r.ok) return { items: [] };
    return await r.json();
  } catch {
    return { items: [] };
  }
}
