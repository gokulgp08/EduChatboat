# EduHelperAgent - Educational AI Chatbot 📚

A Laravel-based educational chatbot powered by LarAgent that helps school students learn about **Solar System**, **Fractions**, and **Water Cycle**.

![Laravel](https://img.shields.io/badge/Laravel-12.x-red?style=flat-square&logo=laravel)
![PHP](https://img.shields.io/badge/PHP-8.3+-blue?style=flat-square&logo=php)
![LarAgent](https://img.shields.io/badge/LarAgent-0.8.0-green?style=flat-square)

## ✨ Features

- 🤖 **AI-Powered Responses** - Uses Groq's Llama 3.3 70B for intelligent, educational responses
- 📝 **Topic Focused** - Specialized in Solar System, Fractions, and Water Cycle
- 💬 **Conversation Memory** - Remembers previous messages in the chat session
- ⚡ **Concise Answers** - All responses are limited to 60 words for clarity
- 🛡️ **Topic Restrictions** - Politely redirects off-topic questions
- 🎨 **Modern Chat UI** - Beautiful dark-themed web interface

## 📋 Requirements

- PHP 8.3 or higher
- Composer
- Groq API Key (free from console.groq.com)

## 🚀 Quick Start

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd ChatBoat
composer install
```

### 2. Environment Setup

```bash
cp .env.example .env
php artisan key:generate
```

### 3. Get Free Groq API Key

1. Go to [Groq Console](https://console.groq.com)
2. Sign up (free, no credit card needed)
3. Go to **API Keys** → **Create API Key**
4. Add to your `.env` file:

```env
GROQ_API_KEY=your_groq_api_key_here
```

### 4. Run the Application

```bash
php -S localhost:8000 -t public
```

### 5. Open the Chat UI

Open **http://localhost:8000/chat.html** in your browser 🎉

## 📖 Usage

### Web Interface

Visit `http://localhost:8000/chat.html` for the interactive chat UI:
- Click topic buttons (Solar System, Fractions, Water Cycle)
- Type custom questions
- View conversation history

### API Endpoint

**POST** `/api/chat`

```json
{
    "message": "Tell me about the planets in our solar system",
    "session_id": "user123"
}
```

#### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `message` | string | Yes | The student's question (max 1000 chars) |
| `session_id` | string | Yes | Unique session identifier for chat history |

#### Example Response

```json
{
    "success": true,
    "response": "Hello! 🌟 Our solar system has 8 amazing planets...",
    "session_id": "user123"
}
```

### Test with cURL

```bash
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "What is a fraction?", "session_id": "student001"}'
```

## 📁 Project Structure

```
ChatBoat/
├── app/
│   ├── AiAgents/
│   │   └── EduHelperAgent.php     # AI Agent configuration
│   └── Http/Controllers/
│       └── ChatController.php      # API controller
├── config/
│   └── laragent.php               # LarAgent configuration
├── public/
│   └── chat.html                  # Chat UI (standalone)
├── routes/
│   └── api.php                    # API routes
└── .env                           # Environment configuration
```

## 🧠 How It Works

```mermaid
graph LR
    A[User] --> B[Chat UI]
    B --> C[POST /api/chat]
    C --> D[EduHelperAgent]
    D --> E[Groq API]
    E --> D
    D --> C
    C --> B
    B --> A
```

1. **User sends message** via chat UI or API
2. **EduHelperAgent** processes with session history
3. **Groq AI** generates educational response (max 60 words)
4. **Topic validation** ensures on-topic answers
5. **Response returned** to user

## ⚙️ Agent Configuration

| Property | Value | Description |
|----------|-------|-------------|
| `$model` | `llama-3.3-70b-versatile` | Groq's Llama model |
| `$history` | `CacheChatHistory` | Session persistence |
| `$provider` | `groq` | Free Groq API |
| `$temperature` | `0.7` | Balanced creativity |

## 🧪 Testing

### Test Valid Topic
```bash
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "How big is the sun?", "session_id": "test1"}'
```

### Test Off-Topic (Should Reject)
```bash
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Tell me about dinosaurs", "session_id": "test1"}'
```

Expected response: *"I can only help with Solar System, Fractions, or Water Cycle for now 😊"*

### Test Conversation Memory
```bash
# First message
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Tell me about Mars", "session_id": "memory_test"}'

# Follow-up (should remember context)
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "How far is it from Earth?", "session_id": "memory_test"}'
```

## 📚 Resources

- [LarAgent Documentation](https://docs.laragent.ai/)
- [Laravel Documentation](https://laravel.com/docs)
- [Groq Console](https://console.groq.com/)

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.

---

Made with ❤️ for educational purposes
