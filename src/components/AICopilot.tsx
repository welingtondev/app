'use client';

import { useState, useRef, useEffect } from 'react';
import { Loader2, Send, FileText, X, Settings, Trash2, Copy, Check } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface FileContext {
  name: string;
  content: string;
}

const models = [
  { id: 'openrouter/auto', name: 'Auto (Recomendado)' },
  { id: 'meta-llama/llama-2-70b-chat', name: 'Llama 2 70B' },
  { id: 'mistralai/mistral-7b-instruct', name: 'Mistral 7B' },
  { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo' },
  { id: 'gpt-4', name: 'GPT-4' },
];

export function AICopilot() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [fileContext, setFileContext] = useState<FileContext | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [selectedModel, setSelectedModel] = useState('openrouter/auto');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 1000000) {
      alert('Arquivo muito grande (máx 1MB)');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setFileContext({
        name: file.name,
        content,
      });
    };
    reader.readAsText(file);
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/copilot/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: messages.map((msg) => ({
            role: msg.role,
            content: msg.content,
          })),
          model: selectedModel,
          fileContext,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erro ao conectar com OpenRouter');
      }

      const data = await response.json();

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.content,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Error:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `❌ Erro: ${
          error instanceof Error ? error.message : 'Falha ao processar mensagem'
        }`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 rounded-full p-4 shadow-lg transition-all
                   bg-gradient-to-r from-purple-600 to-blue-600 hover:shadow-xl
                   text-white z-40 hover:scale-110 active:scale-95"
        title="Abrir AI Copilot"
      >
        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z" />
        </svg>
      </button>
    );
  }

  return (
    <div
      className="fixed bottom-6 right-6 w-96 max-h-[600px] flex flex-col
                  shadow-2xl z-50 bg-white border border-gray-200
                  rounded-lg overflow-hidden animate-in fade-in slide-in-from-bottom-4"
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5" />
          <div>
            <h2 className="font-semibold">AI Copilot</h2>
            <p className="text-xs opacity-90">OpenRouter</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="p-1 hover:bg-purple-600 rounded-full transition"
            title="Configurações"
          >
            <Settings className="w-5 h-5" />
          </button>
          <button
            onClick={() => setIsOpen(false)}
            className="p-1 hover:bg-purple-600 rounded-full transition"
            title="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Settings */}
      {showSettings && (
        <div className="bg-gray-100 border-b border-gray-200 p-3 space-y-3 shrink-0">
          <div>
            <label className="text-xs font-semibold text-gray-700 block mb-2">
              Modelo IA:
            </label>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg
                         focus:outline-none focus:border-purple-500"
            >
              {models.map((model) => (
                <option key={model.id} value={model.id}>
                  {model.name}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => {
              setMessages([]);
              setShowSettings(false);
            }}
            className="w-full text-xs py-2 bg-red-100 text-red-700 rounded
                       hover:bg-red-200 transition font-medium flex items-center justify-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            Limpar conversa
          </button>
        </div>
      )}

      {/* File Context */}
      {fileContext && (
        <div className="bg-purple-50 border-b border-purple-200 p-3 flex items-center justify-between shrink-0">
          <span className="text-sm font-medium text-purple-900 truncate">
            📄 {fileContext.name}
          </span>
          <button
            onClick={() => setFileContext(null)}
            className="text-purple-600 hover:text-purple-700 p-1"
            title="Remover arquivo"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {messages.length === 0 && (
          <div className="h-full flex items-center justify-center text-center">
            <div className="text-gray-500">
              <p className="font-semibold mb-2">👋 Bem-vindo ao AI Copilot!</p>
              <p className="text-sm mb-3">Powered by OpenRouter</p>
              <p className="text-xs">
                Faça perguntas sobre seu código ou envie um arquivo para análise.
              </p>
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-3 animate-in fade-in slide-in-from-bottom
                        ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-xs px-4 py-2 rounded-lg group
                          ${
                            msg.role === 'user'
                              ? 'bg-blue-600 text-white rounded-br-none'
                              : 'bg-gray-200 text-gray-900 rounded-bl-none'
                          }`}
            >
              <div className="relative">
                <div className="text-sm prose prose-sm max-w-none
                            prose-p:my-1 prose-pre:my-2 prose-pre:p-2
                            prose-code:px-1 prose-code:rounded
                            prose-a:text-blue-600 prose-a:underline">
                  <ReactMarkdown>
                    {msg.content}
                  </ReactMarkdown>
                </div>

                {msg.role === 'assistant' && (
                  <button
                    onClick={() => copyToClipboard(msg.content, msg.id)}
                    className="absolute -top-8 right-0 p-1 rounded opacity-0 group-hover:opacity-100
                              transition bg-gray-300 hover:bg-gray-400 text-gray-800"
                    title="Copiar"
                  >
                    {copiedId === msg.id ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex gap-3 animate-in fade-in">
            <div className="bg-gray-200 text-gray-900 px-4 py-2 rounded-lg flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="text-sm">Pensando...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-gray-200 p-4 bg-white space-y-3 shrink-0">
        <div className="flex gap-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            className="hidden"
            accept=".ts,.tsx,.js,.jsx,.json,.sql,.md,.txt,.py,.java,.go,.rs,.css,.html"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className={`p-2 rounded-lg transition text-gray-600
                        hover:bg-gray-100
                        ${fileContext ? 'bg-blue-100 text-blue-600' : ''}`}
            title="Upload arquivo"
          >
            <FileText className="w-5 h-5" />
          </button>

          <div className="flex-1 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && !loading && sendMessage()}
              placeholder="Faça uma pergunta..."
              className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg
                         focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500
                         disabled:bg-gray-100"
              disabled={loading}
            />
            <button
              onClick={sendMessage}
              disabled={loading || !input.trim()}
              className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg
                         transition disabled:opacity-50 disabled:cursor-not-allowed
                         flex items-center gap-2 font-medium"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
