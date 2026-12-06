import { useEffect, useRef, useState } from 'react'
import { suggestedQuestions } from '../data/sampleMatch.js'
import { askAI } from '../services/api.js'
import { Icon } from './Icon.jsx'

export function CompanionCard() {
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const requestInProgress = useRef(false)
  const nextMessageId = useRef(0)
  const conversationRef = useRef(null)

  useEffect(() => {
    const conversation = conversationRef.current
    if (conversation) conversation.scrollTop = conversation.scrollHeight
  }, [messages, loading, error])

  async function submitQuestion(value) {
    const submittedQuestion = value.trim()
    if (!submittedQuestion) {
      setError('Enter a question about the match first.')
      return
    }
    if (requestInProgress.current) return

    requestInProgress.current = true
    setLoading(true)
    setError('')
    setQuestion('')
    const questionMessageId = ++nextMessageId.current
    setMessages((current) => [
      ...current,
      { id: questionMessageId, role: 'user', text: submittedQuestion },
    ])

    try {
      const result = await askAI(submittedQuestion)
      if (!result.answer?.trim()) {
        throw new Error('The AI service returned an empty answer. Please try again.')
      }
      const answerMessageId = ++nextMessageId.current
      setMessages((current) => [
        ...current,
        {
          id: answerMessageId,
          role: 'assistant',
          text: result.answer.trim(),
          model: result.model,
        },
      ])
    } catch (requestError) {
      setError(requestError.message || 'Could not get an answer. Please try again.')
    } finally {
      requestInProgress.current = false
      setLoading(false)
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    void submitQuestion(question)
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-white/[0.09] bg-[#101d19]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#b7f36a]/10 text-[#b7f36a]"><Icon name="spark" className="h-[19px] w-[19px]" /></div>
          <div><h2 className="text-base font-semibold">AI Cricket Companion</h2><p className="mt-0.5 text-xs text-[#a1b0a8]">A little more context for every moment</p></div>
        </div>
        <span className="rounded-full border border-[#b7f36a]/20 bg-[#b7f36a]/[0.06] px-2.5 py-1 text-[10px] font-medium tracking-wide text-[#c5ed9d]">SIMULATED MATCH CONTEXT</span>
      </div>

      <div className="p-5 sm:p-6">
        <div className="flex gap-3">
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#1e3227] text-[#b7f36a]"><Icon name="spark" className="h-4 w-4" /></div>
          <div className="min-w-0 max-w-2xl rounded-2xl rounded-tl-md border border-white/[0.06] bg-[#14221c] px-4 py-3">
            <p className="break-words text-sm leading-6 text-[#d7e2da]">Hi! I’m your cricket companion. Ask me about the field, the match situation, or why the captain might be making a move.</p>
            <p className="mt-2 text-[11px] text-[#91a198]">Answers use the simulated sample match data.</p>
          </div>
        </div>

        {messages.length > 0 && (
          <div ref={conversationRef} className="custom-scrollbar mt-5 max-h-80 min-w-0 space-y-3 overflow-y-auto pr-1" aria-live="polite" aria-label="Conversation">
            {messages.map((message) => (
              <div key={message.id} className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : ''}`}>
                {message.role === 'assistant' && (
                  <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#1e3227] text-[#b7f36a]"><Icon name="spark" className="h-4 w-4" /></div>
                )}
                <div className={`min-w-0 max-w-2xl rounded-2xl px-4 py-3 ${message.role === 'user' ? 'rounded-tr-md border border-[#b7f36a]/15 bg-[#b7f36a]/[0.08]' : 'rounded-tl-md border border-white/[0.06] bg-[#14221c]'}`}>
                  <p className="break-words whitespace-pre-wrap text-sm leading-6 text-[#d7e2da]">{message.text}</p>
                  {message.model && <p className="mt-2 text-[11px] text-[#91a198]">Gemini · {message.model}</p>}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex gap-3" role="status">
                <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#1e3227] text-[#b7f36a]"><Icon name="spark" className="h-4 w-4" /></div>
                <div className="rounded-2xl rounded-tl-md border border-[#b7f36a]/15 bg-[#14221c] px-4 py-3 text-sm text-[#c5d2c9]">Thinking about the match…</div>
              </div>
            )}
          </div>
        )}

        {error && <p className="mt-4 break-words rounded-lg border border-rose-300/20 bg-rose-300/[0.07] px-3 py-2 text-sm leading-6 text-rose-100" role="alert">{error}</p>}

        <div className="mt-5 flex flex-wrap gap-2 sm:pl-11">
          {suggestedQuestions.map((suggestedQuestion) => (
            <button
              key={suggestedQuestion}
              type="button"
              disabled={loading}
              onClick={() => void submitQuestion(suggestedQuestion)}
              className="group inline-flex items-center gap-2 rounded-full border border-white/[0.09] bg-white/[0.025] px-3.5 py-2.5 text-left text-xs text-[#adbab2] transition-colors hover:border-[#b7f36a]/25 hover:bg-[#b7f36a]/[0.05] hover:text-[#d9ebce] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {suggestedQuestion}<Icon name="chevron" className="h-3.5 w-3.5 shrink-0 text-[#6d8075] group-hover:text-[#b7f36a]" />
            </button>
          ))}
        </div>

        <form className="mt-5 flex gap-2 rounded-xl border border-white/[0.09] bg-[#0c1713] p-1.5 sm:ml-11" onSubmit={handleSubmit}>
          <label htmlFor="companion-question" className="sr-only">Ask a cricket question</label>
          <input
            id="companion-question"
            type="text"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="Ask anything about the game…"
            disabled={loading}
            className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-[#e4ece6] outline-none placeholder:text-[#91a198] disabled:opacity-60"
          />
          <button
            type="submit"
            aria-label="Send question"
            disabled={loading}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#b7f36a] text-[#152215] transition-colors hover:bg-[#c8ff81] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Icon name="send" className="h-[17px] w-[17px]" strokeWidth={2} />
          </button>
        </form>
        <p className="mt-2 text-right text-[11px] text-[#91a198] sm:mr-1">Press Enter to ask · Responses use sample match context</p>
      </div>
    </section>
  )
}
