# 🌀 Tron Ares — LLM Streaming Chat  
Локальный веб-чат с искусственным интеллектом, работающий поверх FastAPI + Ollama.  
Полностью оффлайн. Интерфейс в стиле **Tron Ares (Cinematic Neon)**.  
Поддерживает потоковый вывод токенов, останов генерации, историю чатов и локальные логи.

---

# 📁 Структура проекта

```
llm-streaming-app/
│
├─ backend/
│  ├─ app/
│  │  ├─ main.py
│  │  ├─ api/chat.py
│  │  ├─ core/config.py
│  │  └─ services/logging.py
│  ├─ logs.jsonl
│  └─ requirements.txt
│
├─ frontend/
│  ├─ index.html
│  ├─ css/style.css
│  └─ js/{api.js, app.js}
│
└─ README.md
```

---

# 🚀 Как запустить проект

Работает на:

- Windows  
- macOS  
- Linux  

#### Требования:

- Python **3.10+**
- Ollama
- Модель **gemma3:4b**

---

# 1️⃣ Установка Ollama

Скачать установщик:  
https://ollama.com/download

Загрузить модель:

```bash
ollama pull gemma3:4b
```

Проверка:

```bash
ollama list
```

---

# 2️⃣ Запуск Ollama

### Windows
Обычно запускается автоматически.  
Если нет:

```bat
ollama serve
```

### macOS / Linux

```bash
ollama serve
```

---

# 3️⃣ Запуск backend (FastAPI)

Перейдите в папку:

```bash
cd backend
```

Создайте виртуальное окружение:

### Windows (используем `py -3`)

```bat
py -3 -m venv venv
venv\Scripts\activate
```

### macOS / Linux

```bash
python3 -m venv venv
source venv/bin/activate
```

Установите зависимости:

```bash
pip install -r requirements.txt
```

Запустите backend сервер:

```bash
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

Backend доступен по адресу:

👉 http://127.0.0.1:8000

---

# 4️⃣ Запуск frontend

Откройте новое окно терминала:

```bash
cd frontend
```

Запустите сервер:

### Windows:
```bat
py -3 -m http.server 5500
```

### macOS / Linux:
```bash
python3 -m http.server 5500
```

Frontend доступен по адресу:

👉 http://127.0.0.1:5500

---

# 5️⃣ Использование

1. Перейдите в браузере:  
   http://127.0.0.1:5500
2. Введите сообщение  
3. Нажмите ▶  
4. Модель стримит ответ токен-за-токеном  
5. Кнопка ▶ превращается в STOP  
6. Список чатов слева  
7. Логи и статистика справа  
8. Время в логах всегда локальное (с компьютера пользователя)

---

# 📊 Логи

Логи сохраняются здесь:

```
backend/logs.jsonl
```

Формат:

```json
{
  "id": "...",
  "prompt": "...",
  "answer": "...",
  "started_at": "2025-02-12T14:03:22Z",
  "finished_at": "2025-02-12T14:03:25Z"
}
```

---

# 🎨 Tron Ares UI

- Неоновая палитра cyan/magenta  
- Стеклянные панели  
- Cinematic dark фон  
- Аватар пользователя — ●  
- Аватар ИИ — AI  
- Кнопка отправки превращается в STOP  
- Плавный поток токенов как в ChatGPT

---

# 🛠 Ошибки и решения

### Python не найден
Установить Python 3.10+  
Проверить:

```
py -3 --version
```

### Модель не установлена

```
ollama pull gemma3:4b
```

### Backend не запускается

```
pip install -r backend/requirements.txt
```

### Frontend пустой
Убедитесь что backend работает:
http://127.0.0.1:8000

---

# 📌 Лицензия
MIT — можно использовать и модифицировать свободно.

---

# ⭐ Автор
UI: Tron Ares Custom Edition  
Backend: FastAPI  
LLM Engine: Ollama (gemma3:4b)  
Frontend: HTML + CSS + Streaming JavaScript
