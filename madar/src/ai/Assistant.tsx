import React, { useState, useEffect, useCallback } from 'react'

// AI Provider types and abstraction layer

export interface AIProvider {
  id: string
  name: string
  type: 'primary' | 'alternative'
  apiKey?: string
  endpoint: string
  model: string
  capabilities: AICapabilities
  costPerToken?: number
  maxTokens?: number
}

export interface AICapabilities {
  chat: boolean
  tools: boolean
  memory: boolean
  vision: boolean
  codeGeneration: boolean
  search: boolean
}

export interface AIMessage {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: string
  metadata?: {
    provider?: string
    model?: string
    tokensUsed?: number
  }
}

export interface AIActionPreview {
  id: string
  title: string
  description: string
  type: 'create' | 'edit' | 'complete' | 'postpone' | 'other'
  affectedItems: string[]
  confirmed: boolean
}

export interface AIContext {
  userId: string
  preferences: Record<string, any>
  recentActivity: string[]
  activeTasks: string[]
  currentGoals: string[]
  activeProjects: string[]
}

export function AIAssistant() {
  const [provider, setProvider] = useState<AIProvider | null>(null)
  const [messages, setMessages] = useState<AIMessage[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isThinking, setIsThinking] = useState(false)
  const [pendingAction, setPendingAction] = useState<AIActionPreview | null>(null)
  const [memory, setMemory] = useState<Map<string, any>>(new Map())

  // Load provider configuration from localStorage
  useEffect(() => {
    const storedProvider = localStorage.getItem('madar-ai-provider')
    if (storedProvider) {
      setProvider(JSON.parse(storedProvider))
    }
    const storedMemory = localStorage.getItem('madar-ai-memory')
    if (storedMemory) {
      setMemory(new Map(JSON.parse(storedMemory)))
    }
  }, [])

  // Save provider and memory to localStorage
  useEffect(() => {
    if (provider) {
      localStorage.setItem('madar-ai-provider', JSON.stringify(provider))
    }
    localStorage.setItem('madar-ai-memory', JSON.stringify(Array.from(memory.entries())))
  }, [provider, memory])

  // Available free-first providers
  const availableProviders: AIProvider[] = [
    {
      id: 'openai-gpt-3.5',
      name: 'OpenAI GPT-3.5 Turbo',
      type: 'primary',
      endpoint: 'https://api.openai.com/v1/chat/completions',
      model: 'gpt-3.5-turbo',
      capabilities: {
        chat: true,
        tools: true,
        memory: true,
        codeGeneration: true,
        search: true,
      },
      maxTokens: 4096,
    },
    {
      id: 'anthropic-claude-3-haiku',
      name: 'Anthropic Claude 3 Haiku',
      type: 'alternative',
      endpoint: 'https://api.anthropic.com/v1/messages',
      model: 'claude-3-haiku-20240307',
      capabilities: {
        chat: true,
        tools: true,
        memory: true,
        codeGeneration: true,
      },
      maxTokens: 8192,
    },
    {
      id: 'google-gemini-flash',
      name: 'Google Gemini Flash',
      type: 'alternative',
      endpoint: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash:generateContent',
      model: 'gemini-1.5-flash',
      capabilities: {
        chat: true,
        tools: true,
        memory: false,
        search: true,
      },
      maxTokens: 8192,
    },
  ]

  // Select provider (free-first policy)
  const selectProvider = useCallback((preferredType: 'primary' | 'alternative') => {
    const filtered = availableProviders.filter(p => p.type === preferredType)
    if (filtered.length > 0) {
      // Prefer free/tiered providers first
      setProvider(filtered[0])
    }
  }, [])

  // Send message to AI
  const sendMessage = useCallback(async (content: string) => {
    if (!provider) {
      selectProvider('primary')
      if (!provider) {
        addMessage('system', 'لا يوجد Provider AI مفعل. يرجى تعيين مزود للذكاء الاصطناعي في الإعدادات.')
        return
      }
    }

    setIsLoading(true)
    setIsThinking(true)

    try {
      const response = await fetch(provider.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(provider.apiKey ? { 'Authorization': `Bearer ${provider.apiKey}` } : {}),
        },
        body: JSON.stringify({
          model: provider.model,
          messages: messages.map(m => ({
            role: m.role,
            content: m.content,
          })),
          max_tokens: provider.maxTokens,
          temperature: 0.7,
        }),
      })

      if (!response.ok) {
        throw new Error('خطأ في الاتصال بخدمة الذكاء الاصطناعي')
      }

      const data = await response.json()
      const assistantContent = data.choices?.[0]?.message?.content || 'لا يمكنني الاستجابة في هذه اللحظة.'

      addMessage('assistant', assistantContent)

      // Check for actionable content
      checkForActions(assistantContent)

    } catch (error) {
      console.error('AI error:', error)
      addMessage('system', 'عذرًا، حدث خطأ في خدمة الذكاء الاصطناعي. سيظل التطبيق يعمل بدونها.')
    } finally {
      setIsLoading(false)
      setIsThinking(false)
    }
  }, [provider, messages, selectProvider])

  // Add message to conversation
  const addMessage = useCallback((role: 'user' | 'assistant' | 'system', content: string) => {
    const newMessage: AIMessage = {
      id: `msg-${Date.now()}`,
      role,
      content,
      timestamp: new Date().toISOString(),
    }
    setMessages(prev => [...prev, newMessage])
  }, [])

  // Check for actionable content in AI response
  const checkForActions = useCallback((content: string) => {
    const lowerContent = content.toLowerCase()

    // Check for task creation patterns
    if (/create (a )?task/i.test(lowerContent) || /add (a )?task/i.test(lowerContent)) {
      setPendingAction({
        id: `action-${Date.now()}`,
        title: 'إنشاء مهمة',
        description: 'هل تريد إنشاء مهمة بناءً على اقتراح الذكاء الاصطناعي؟',
        type: 'create',
        affectedItems: [],
        confirmed: false,
      })
    }

    // Check for goal creation patterns
    if (/create (a )?goal/i.test(lowerContent) || /add (a )?goal/i.test(lowerContent)) {
      setPendingAction({
        id: `action-${Date.now()}`,
        title: 'إنشاء هدف',
        description: 'هل تريد إنشاء هدف بناءً على اقتراح الذكاء الاصطناعي؟',
        type: 'create',
        affectedItems: [],
        confirmed: false,
      })
    }

    // Check for habit creation patterns
    if (/create (a )?habit/i.test(lowerContent) || /add (a )?habit/i.test(lowerContent)) {
      setPendingAction({
        id: `action-${Date.now()}`,
        title: 'إنشاء عادة',
        description: 'هل تريد إنشاء عادة بناءً على اقتراح الذكاء الاصطناعي؟',
        type: 'create',
        affectedItems: [],
        confirmed: false,
      })
    }

    // Check for project creation patterns
    if (/create (a )?project/i.test(lowerContent) || /add (a )?project/i.test(lowerContent)) {
      setPendingAction({
        id: `action-${Date.now()}`,
        title: 'إنشاء مشروع',
        description: 'هل تريد إنشاء مشروع بناءً على اقتراح الذكاء الاصطناعي؟',
        type: 'create',
        affectedItems: [],
        confirmed: false,
      })
    }
  }, [])

  // Confirm or decline AI action
  const confirmAction = useCallback((actionId: string) => {
    setPendingAction(prev => prev ? prev : null)
    // In a real implementation, this would trigger the actual action
    addMessage('system', 'تم تطبيق إجراء الذكاء الاصطناعي')
  }, [])

  const declineAction = useCallback((actionId: string) => {
    setPendingAction(prev => prev ? null : prev)
    addMessage('system', 'تم رفض إجراء الذكاء الاصطناعي')
  }, [])

  // AI Actions UI
  if (pendingAction) {
    return (
      <div className="min-h-screen bg-bg-primary text-text-primary">
        <div className="p-4 mb-4 rounded-lg bg-burgundy-primary/10 border border-burgundy-primary/30">
          <h3 className="text-semibold text-burgundy-primary mb-2">
            اقتراح من MADAR AI
          </h3>
          <p className="text-text-secondary mb-4">{pendingAction.description}</p>

          <div className="flex gap-3">
            <button
              className="flex-1 bg-burgundy-primary text-white px-4 py-2 rounded-lg hover:bg-burgundy-primary/90 transition-colors"
              onClick={() => confirmAction(pendingAction.id)}
              aria-label="موافقة على إجراء الذكاء الاصطناعي"
            >
              موافقة
            </button>
            <button
              className="flex-1 bg-disabled text-disabled px-4 py-2 rounded-lg hover:bg-disabled/80 transition-colors"
              onClick={() => declineAction(pendingAction.id)}
              aria-label="رفض إجراء الذكاء الاصطناعي"
            >
              رفض
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary">
      <div className="bg-bg-secondary/50 backdrop-blur-sm border-b border-border/20">
        <div className="max-w-[1440px] mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">مساعد MADAR الذكي</h2>

            <div className="flex items-center gap-2">
              {provider ? (
                <div className="px-3 py-1 rounded text-sm text-burgundy-primary bg-burgundy-primary/10">
                  {provider.name}
                </div>
              ) : (
                <button
                  className="px-3 py-1 rounded text-sm text-burgundy-primary hover:text-burgundy-primary/90 transition-colors"
                  onClick={() => selectProvider('primary')}
                  aria-label="اختيار Provider AI"
                >
                  AI
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="p-4">
        {/* Chat Messages */}
        <div className="h-[400px] overflow-y-auto space-y-3 mb-3">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`p-3 rounded ${msg.role === 'user' ? 'bg-bg-widget' : 'bg-burgundy-primary/10'}`
            }>
              <p className="text-text-primary">{msg.content}</p>
              <p className="text-xs text-text-muted/60">
                {new Date(msg.timestamp).toLocaleTimeString('ar-AE')}
              </p>
            </div>
          ))}

          {/* System messages */}
          {messages.filter(m => m.role === 'system').map((msg) => (
            <div
              key={msg.id}
              className="p-3 rounded bg-bg-widget/50 text-text-secondary"
            >
              <p>{msg.content}</p>
            </div>
          ))}
        </div>

        {/* AI Input Area */}
        <div className="flex gap-2">
          <input
            type="text"
            value=""
            onChange={(e) => console.log(e.target.value)}
            className="flex-1 rounded-lg border border-border/30 p-2 focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="اسأل MADAR AI..."
            onKeyPress={(e) => {
              if (e.key === 'Enter' && e.target.value.trim()) {
                addMessage('user', e.target.value.trim())
                sendMessage(e.target.value.trim())
                e.target.value = ''
              }
            }}
          />
          <button
            className="p-2 rounded-lg hover:bg-bg-widget transition-colors"
            onClick={() => {
              const input = document.querySelector('input') as HTMLInputElement
              if (input?.value.trim()) {
                addMessage('user', input.value.trim())
                sendMessage(input.value.trim())
                input.value = ''
              }
            }}
            aria-label="إرسال رسالة للذكاء الاصطناعي"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 5v14M12 5l5 7H4l5-7H12z" />
            </svg>
          </button>
        </div>

        {/* Pending Action Preview */}
        {pendingAction && (
          <ActionPreviewDialog
            action={pendingAction}
            onConfirm={confirmAction}
            onDecline={declineAction}
          />
        )}
      </div>
    </div>
  )
}

// Action Preview Dialog
function ActionPreviewDialog({
  action,
  onConfirm,
  onDecline,
}: {
  action: AIActionPreview
  onConfirm: (actionId: string) => void
  onDecline: (actionId: string) => void
}) {
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-bg-widget rounded-lg p-6 w-full max-w-md border border-border/30">
        <h3 className="text-semibold text-text-primary mb-4">إجراء من MADAR AI</h3>
        <p className="text-text-secondary mb-4 line-clamp-2">
          {action.description}
        </p>

        <div className="mt-4">
          <p className="text-caption text-text-secondary mb-2">
            سيؤثر هذا الإجراء على:
          </p>
          <ul className="space-y-1 text-text-secondary text-sm">
            {action.affectedItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="flex gap-3 mt-4">
          <button
            className="flex-1 bg-burgundy-primary text-white px-4 py-2 rounded-lg hover:bg-burgundy-primary/90 transition-colors"
            onClick={() => onConfirm(action.id)}
            aria-label="موافقة على الإجراء"
          >
            تنفيذ
          </button>
          <button
            className="flex-1 bg-disabled text-disabled px-4 py-2 rounded-lg hover:bg-disabled/80 transition-colors"
            onClick={() => onDecline(action.id)}
            aria-label="رفض الإجراء"
          >
            إلغاء
          </button>
        </div>
      </div>
    </div>
  )
}

export default AIAssistant