import React, { useState, useRef, useEffect } from 'react';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Send, Bot, User, Sparkles, BookOpen, Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';

// Generate a random session ID
const generateSessionId = () => {
    return 'session_' + Math.random().toString(36).substring(2, 15);
};

// Topic pills for quick suggestions
const TOPICS = [
    { label: '🌍 Solar System', query: 'Tell me about the solar system' },
    { label: '➗ Fractions', query: 'How do I add fractions?' },
    { label: '💧 Water Cycle', query: 'Explain the water cycle' },
];

export default function ChatApp() {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [sessionId] = useState(generateSessionId);
    const messagesEndRef = useRef(null);

    // Auto-scroll to bottom on new messages
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Send message to API
    const sendMessage = async (messageText) => {
        if (!messageText.trim() || isLoading) return;

        const userMessage = { role: 'user', content: messageText };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify({
                    message: messageText,
                    session_id: sessionId,
                }),
            });

            const data = await response.json();

            if (data.success) {
                setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
            } else {
                setMessages(prev => [...prev, {
                    role: 'assistant',
                    content: data.error || 'Sorry, something went wrong. Please try again!'
                }]);
            }
        } catch (error) {
            console.error('Chat error:', error);
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: 'Oops! Could not connect to the server. Please check if the API is running.'
            }]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        sendMessage(input);
    };

    const handleTopicClick = (query) => {
        sendMessage(query);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-zinc-950 via-zinc-900 to-indigo-950 flex flex-col">
            {/* Header */}
            <header className="border-b border-zinc-800/50 bg-zinc-900/50 backdrop-blur-xl sticky top-0 z-10">
                <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/25">
                        <BookOpen className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold text-white flex items-center gap-2">
                            EduHelper
                            <Sparkles className="w-5 h-5 text-yellow-400" />
                        </h1>
                        <p className="text-sm text-zinc-400">Your AI Learning Assistant</p>
                    </div>
                </div>
            </header>

            {/* Chat Messages */}
            <main className="flex-1 overflow-auto">
                <div className="max-w-4xl mx-auto px-4 py-6">
                    {messages.length === 0 ? (
                        // Welcome Screen
                        <div className="text-center py-16">
                            <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-indigo-500/30">
                                <Bot className="w-12 h-12 text-white" />
                            </div>
                            <h2 className="text-3xl font-bold text-white mb-3">
                                Hello, Student! 👋
                            </h2>
                            <p className="text-zinc-400 text-lg mb-8 max-w-md mx-auto">
                                I'm EduHelper, your friendly learning assistant. I can help you understand:
                            </p>

                            {/* Topic Pills */}
                            <div className="flex flex-wrap justify-center gap-3 mb-8">
                                {TOPICS.map((topic, index) => (
                                    <button
                                        key={index}
                                        onClick={() => handleTopicClick(topic.query)}
                                        className="px-5 py-3 rounded-full bg-zinc-800/50 border border-zinc-700/50 text-zinc-300 hover:bg-gradient-to-r hover:from-indigo-500/20 hover:to-purple-500/20 hover:border-indigo-500/50 hover:text-white transition-all duration-300 text-base font-medium"
                                    >
                                        {topic.label}
                                    </button>
                                ))}
                            </div>

                            <p className="text-zinc-500 text-sm">
                                Click a topic above or type your question below!
                            </p>
                        </div>
                    ) : (
                        // Message List
                        <div className="space-y-6">
                            {messages.map((message, index) => (
                                <div
                                    key={index}
                                    className={cn(
                                        'flex gap-4',
                                        message.role === 'user' ? 'justify-end' : 'justify-start'
                                    )}
                                >
                                    {message.role === 'assistant' && (
                                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-indigo-500/25">
                                            <Bot className="w-5 h-5 text-white" />
                                        </div>
                                    )}

                                    <div
                                        className={cn(
                                            'max-w-[75%] px-5 py-4 rounded-2xl',
                                            message.role === 'user'
                                                ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-br-md shadow-lg shadow-indigo-500/25'
                                                : 'bg-zinc-800/50 text-zinc-100 border border-zinc-700/50 rounded-bl-md'
                                        )}
                                    >
                                        <p className="text-base leading-relaxed whitespace-pre-wrap">
                                            {message.content}
                                        </p>
                                    </div>

                                    {message.role === 'user' && (
                                        <div className="w-10 h-10 rounded-xl bg-zinc-700 flex items-center justify-center flex-shrink-0">
                                            <User className="w-5 h-5 text-zinc-300" />
                                        </div>
                                    )}
                                </div>
                            ))}

                            {/* Loading indicator */}
                            {isLoading && (
                                <div className="flex gap-4 justify-start">
                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-indigo-500/25">
                                        <Bot className="w-5 h-5 text-white" />
                                    </div>
                                    <div className="bg-zinc-800/50 border border-zinc-700/50 rounded-2xl rounded-bl-md px-5 py-4">
                                        <div className="flex items-center gap-2 text-zinc-400">
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                            <span>Thinking...</span>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div ref={messagesEndRef} />
                        </div>
                    )}
                </div>
            </main>

            {/* Input Area */}
            <footer className="border-t border-zinc-800/50 bg-zinc-900/50 backdrop-blur-xl sticky bottom-0">
                <div className="max-w-4xl mx-auto px-4 py-4">
                    <form onSubmit={handleSubmit} className="flex gap-3">
                        <Input
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask about Solar System, Fractions, or Water Cycle..."
                            disabled={isLoading}
                            className="flex-1"
                        />
                        <Button
                            type="submit"
                            disabled={isLoading || !input.trim()}
                            size="icon"
                            className="w-12 h-12"
                        >
                            {isLoading ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <Send className="w-5 h-5" />
                            )}
                        </Button>
                    </form>
                    <p className="text-center text-zinc-600 text-xs mt-3">
                        Powered by LarAgent + Groq AI • Responses limited to 60 words
                    </p>
                </div>
            </footer>
        </div>
    );
}
