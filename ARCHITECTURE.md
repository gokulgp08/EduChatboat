# EduHelperAgent - Architecture & Code Walkthrough 🏗️

This document provides a detailed explanation of the code structure and how the EduHelperAgent works internally.

---

## 📁 Project Structure

```
ChatBoat/
│
├── app/
│   ├── AiAgents/
│   │   └── EduHelperAgent.php      # 🤖 The AI Agent (core logic)
│   │
│   └── Http/Controllers/
│       └── ChatController.php       # 🎮 API Controller
│
├── config/
│   └── laragent.php                 # ⚙️ LarAgent configuration
│
├── public/
│   ├── chat.html                    # 🎨 Chat UI (frontend)
│   └── router.php                   # 🔀 PHP server router
│
├── routes/
│   ├── api.php                      # 🛤️ API routes
│   └── web.php                      # 🌐 Web routes
│
├── bootstrap/
│   └── app.php                      # 🚀 Application bootstrap
│
└── .env                             # 🔐 Environment variables
```

---

## 🤖 The Agent: EduHelperAgent.php

**Location:** `app/AiAgents/EduHelperAgent.php`

This is the **heart of the application** - where the AI agent is defined.

### Class Overview

```php
<?php

namespace App\AiAgents;

use LarAgent\Agent;
use LarAgent\History\CacheChatHistory;

class EduHelperAgent extends Agent
{
    // Agent configuration properties
    protected $model = 'llama-3.3-70b-versatile';
    protected $history = CacheChatHistory::class;
    protected $provider = 'groq';
    protected $temperature = 0.7;
    protected $maxCompletionTokens = 200;
    protected $tools = [];
    
    // Agent behavior methods
    public function instructions() { ... }
    public function prompt($message) { ... }
}
```

### Key Properties Explained

| Property | Value | Purpose |
|----------|-------|---------|
| `$model` | `llama-3.3-70b-versatile` | The LLM model used (Groq's Llama) |
| `$history` | `CacheChatHistory::class` | Enables conversation memory across requests |
| `$provider` | `groq` | Uses Groq as the AI provider (configured in laragent.php) |
| `$temperature` | `0.7` | Controls creativity (0=focused, 1=creative) |
| `$maxCompletionTokens` | `200` | Limits response length |

### The `instructions()` Method

This defines the **system prompt** - the agent's personality and rules:

```php
public function instructions()
{
    return <<<INSTRUCTIONS
You are EduHelper, a friendly and knowledgeable educational assistant...

## Topic Restrictions:
You can ONLY help with these three topics:
1. **Solar System** - planets, sun, moons, asteroids
2. **Fractions** - adding, subtracting, multiplying fractions
3. **Water Cycle** - evaporation, condensation, precipitation

## Response Rules:
- Keep ALL responses under 60 words maximum
- If topic is not listed above, respond with:
  "I can only help with Solar System, Fractions, or Water Cycle for now 😊"
INSTRUCTIONS;
}
```

### The `prompt()` Method

Processes user input before sending to the LLM:

```php
public function prompt($message)
{
    return $message;  // Pass through unchanged
}
```

### How the Agent is Called

```php
// Create agent with session-based history
EduHelperAgent::for($sessionId)->respond($message);
```

- `::for($sessionId)` - Creates/resumes a chat session
- `->respond($message)` - Sends message and gets AI response

---

## 🎮 The Controller: ChatController.php

**Location:** `app/Http/Controllers/ChatController.php`

Handles HTTP requests and connects the API to the agent.

### The `chat()` Method

```php
public function chat(Request $request): JsonResponse
{
    // 1. Validate input
    $validated = $request->validate([
        'message' => 'required|string|max:1000',
        'session_id' => 'required|string|max:100',
    ]);

    try {
        // 2. Call the agent with session ID
        $response = EduHelperAgent::for($validated['session_id'])
            ->respond($validated['message']);

        // 3. Return success response
        return response()->json([
            'success' => true,
            'response' => $response,
            'session_id' => $validated['session_id'],
        ]);
    } catch (\Exception $e) {
        // 4. Handle errors
        return response()->json([
            'success' => false,
            'error' => 'An error occurred...',
        ], 500);
    }
}
```

---

## 🛤️ API Routes: api.php

**Location:** `routes/api.php`

```php
Route::post('/chat', [ChatController::class, 'chat']);
```

This creates the endpoint: `POST /api/chat`

---

## ⚙️ LarAgent Configuration: laragent.php

**Location:** `config/laragent.php`

Defines AI providers and their settings:

```php
'providers' => [
    'groq' => [
        'label' => 'groq',
        'api_key' => env('GROQ_API_KEY'),
        'driver' => \LarAgent\Drivers\Groq\GroqDriver::class,
        'default_context_window' => 131072,
        'default_max_completion_tokens' => 131072,
        'default_temperature' => 1,
    ],
    // Other providers: openai, gemini, claude...
],
```

---

## 🔄 Request Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER JOURNEY                              │
└─────────────────────────────────────────────────────────────────┘

     ┌──────────┐
     │  User    │
     │ Browser  │
     └────┬─────┘
          │
          │ 1. Opens http://localhost:8000/chat.html
          ▼
     ┌──────────┐
     │ chat.html│  (Frontend - Pure HTML/JS)
     └────┬─────┘
          │
          │ 2. User types: "Tell me about Mars"
          │    Clicks Send button
          │
          │ 3. JavaScript makes POST request:
          │    fetch('/api/chat', {
          │      method: 'POST',
          │      body: { message: "...", session_id: "..." }
          │    })
          ▼
     ┌──────────────┐
     │ routes/api.php │  (Laravel Router)
     └────┬───────────┘
          │
          │ 4. Routes to ChatController@chat
          ▼
     ┌────────────────────┐
     │ ChatController.php │  (Controller)
     └────┬───────────────┘
          │
          │ 5. Validates input
          │ 6. Calls: EduHelperAgent::for($sessionId)
          │                         ->respond($message)
          ▼
     ┌─────────────────────┐
     │ EduHelperAgent.php  │  (AI Agent)
     └────┬────────────────┘
          │
          │ 7. Loads chat history from cache
          │ 8. Builds prompt with instructions
          │ 9. Sends to Groq API
          ▼
     ┌──────────────┐
     │   Groq API   │  (External LLM Service)
     │ (Llama 3.3)  │
     └────┬─────────┘
          │
          │ 10. Returns AI response
          ▼
     ┌─────────────────────┐
     │ EduHelperAgent.php  │
     └────┬────────────────┘
          │
          │ 11. Saves response to chat history
          │ 12. Returns response string
          ▼
     ┌────────────────────┐
     │ ChatController.php │
     └────┬───────────────┘
          │
          │ 13. Wraps in JSON response:
          │     { success: true, response: "..." }
          ▼
     ┌──────────┐
     │ chat.html│
     └────┬─────┘
          │
          │ 14. Displays response in chat bubble
          ▼
     ┌──────────┐
     │  User    │  Sees: "Mars is the fourth planet from the Sun! 🔴"
     └──────────┘
```

---

## 💾 Session & Chat History

### How Sessions Work

```
Session ID: "session_abc123"
     │
     ▼
┌─────────────────────────────────────┐
│     CacheChatHistory (Laravel Cache) │
├─────────────────────────────────────┤
│ Key: "laragent_session_abc123"      │
│                                      │
│ Messages:                            │
│ [                                    │
│   { role: "user", content: "Hi" },  │
│   { role: "assistant", content: "Hello! 👋" }, │
│   { role: "user", content: "Mars?" },│
│   { role: "assistant", content: "Mars is..." }│
│ ]                                    │
└─────────────────────────────────────┘
```

- **Same session_id** = Conversation continues (memory preserved)
- **Different session_id** = Fresh conversation

---

## 🎨 Frontend: chat.html

**Location:** `public/chat.html`

A standalone HTML file with:
- **Tailwind CSS** (via CDN) - Styling
- **Lucide Icons** (via CDN) - Icons
- **Vanilla JavaScript** - Interactivity

### Key Functions

```javascript
// Generate unique session ID
const sessionId = 'session_' + Math.random().toString(36).substring(2, 15);

// Send message to API
async function sendMessage(text) {
    const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            message: text,
            session_id: sessionId,
        }),
    });
    const data = await response.json();
    // Display response...
}
```

---

## 🔐 Environment Variables

**File:** `.env`

```env
# Application
APP_NAME=EduHelper
APP_URL=http://localhost

# AI Provider
GROQ_API_KEY=your_groq_api_key_here

# Cache (Required for chat history)
CACHE_STORE=file
```

---

## 📊 Technology Stack Summary

| Layer | Technology | Purpose |
|-------|------------|---------|
| **Frontend** | HTML + Tailwind + JS | User interface |
| **Backend** | Laravel 12 | PHP framework |
| **AI Agent** | LarAgent 0.8.0 | Agent framework |
| **LLM** | Groq (Llama 3.3) | AI responses |
| **History** | Laravel Cache | Session memory |

---

## 🎯 Key Concepts

### 1. Agent-Based Architecture
Instead of raw API calls, we use an **Agent pattern**:
- Encapsulates LLM configuration
- Manages conversation history
- Enforces response rules via instructions

### 2. Session-Based Memory
Each `session_id` maintains its own conversation:
- Enables follow-up questions
- Remembers context within a session
- Isolates different users/conversations

### 3. Topic Guardrails
The agent restricts itself to educational topics:
- Defined in `instructions()` method
- LLM enforces the rules
- Polite rejection for off-topic

---

## 🧪 Testing the Flow

```bash
# Test 1: Valid topic
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"What is 1/2 + 1/4?","session_id":"test"}'

# Test 2: Follow-up (same session)
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"Can you explain more?","session_id":"test"}'

# Test 3: Off-topic
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"What is Bitcoin?","session_id":"test"}'
```

---

*This document is designed to help explain the project during your demo video! 🎥*
