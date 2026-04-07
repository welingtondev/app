import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatRequest {
  messages: ChatMessage[];
  model?: string;
  fileContext?: {
    name: string;
    content: string;
  };
}

export async function POST(request: NextRequest) {
  try {
    const body: ChatRequest = await request.json();
    const { messages, model = 'openrouter/auto', fileContext } = body;

    if (!process.env.OPENROUTER_API_KEY) {
      return NextResponse.json(
        { error: 'OPENROUTER_API_KEY não configurada' },
        { status: 500 }
      );
    }

    // Constrói o contexto do sistema
    let systemMessage = `Você é um assistente de IA especializado em análise de código (Copilot) integrado em um aplicativo Next.js/TypeScript.
Você ajuda desenvolvedores a analisar código, responder perguntas e fornecer soluções.
Data atual: ${new Date().toLocaleDateString('pt-BR')}
Hora: ${new Date().toLocaleTimeString('pt-BR')}

Diretrizes:
- Responda em português (PT-BR) quando apropriado
- Seja conciso mas informativo
- Forneça exemplos de código quando relevante
- Use markdown para formatar respostas`;

    if (fileContext) {
      systemMessage += `\n\n[ANALISANDO ARQUIVO: ${fileContext.name}]
\`\`\`
${fileContext.content}
\`\`\`

Considere este arquivo ao responder perguntas sobre código.`;
    }

    // Chamada à OpenRouter API
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
        'X-Title': 'AI Copilot',
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: 'system',
            content: systemMessage,
          },
          ...messages,
        ],
        temperature: 0.7,
        max_tokens: 2048,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      console.error('OpenRouter API error:', error);
      return NextResponse.json(
        {
          error:
            error.error?.message ||
            'Erro ao conectar com OpenRouter',
        },
        { status: response.status }
      );
    }

    const data = await response.json();

    return NextResponse.json({
      content: data.choices[0].message.content,
      model: data.model,
      usage: data.usage,
    });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Erro ao processar solicitação',
      },
      { status: 500 }
    );
  }
}
