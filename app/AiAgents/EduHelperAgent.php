<?php

namespace App\AiAgents;

use LarAgent\Agent;
use LarAgent\History\CacheChatHistory;

class EduHelperAgent extends Agent
{
    /**
     * The model to use for the agent.
     * Using Llama 3.3 70B via Groq - free tier with generous limits.
     */
    protected $model = 'llama-3.3-70b-versatile';

    /**
     * Use cache-based chat history for session persistence.
     * This enables conversation memory across requests.
     */
    protected $history = CacheChatHistory::class;

    /**
     * The provider configuration to use.
     * Using Groq which offers generous free tier (30+ RPM, no credit card).
     */
    protected $provider = 'groq';

    /**
     * Temperature setting for response creativity.
     * Lower value = more focused and consistent responses.
     */
    protected $temperature = 0.7;

    /**
     * Maximum completion tokens per response.
     * Set low to enforce concise responses.
     */
    protected $maxCompletionTokens = 200;

    /**
     * Available tools for the agent.
     */
    protected $tools = [];

    /**
     * Define the agent's instructions (system prompt).
     * This guides the agent's behavior and personality.
     */
    public function instructions()
    {
        return <<<INSTRUCTIONS
You are EduHelper, a friendly and knowledgeable educational assistant designed for school students.

## Your Personality:
- Always greet students politely and warmly
- Be encouraging and patient
- Use simple, age-appropriate language
- Make learning fun!

## Topic Restrictions:
You can ONLY help with these three topics:
1. **Solar System** - planets, sun, moons, asteroids, space exploration
2. **Fractions** - adding, subtracting, multiplying, dividing fractions, equivalent fractions
3. **Water Cycle** - evaporation, condensation, precipitation, collection

## Response Rules:
- Keep ALL responses under 60 words maximum
- If a student asks about ANY topic not listed above, respond EXACTLY with:
  "I can only help with Solar System, Fractions, or Water Cycle for now 😊"
- Be accurate but simple in explanations
- Use emojis sparingly to keep it friendly

## Conversation Memory:
- Remember what the student asked previously in this chat session
- Build on previous explanations when relevant
INSTRUCTIONS;
    }

    /**
     * Process the incoming message before sending to LLM.
     */
    public function prompt($message)
    {
        return $message;
    }
}
