/** One model call through the Host `llm` service; no agent session, no tools. */
export async function callModel(ctx, { system, user, timeoutMs = 60_000 }) {
  const llm = typeof ctx.get === 'function' ? ctx.get('llm') : undefined
  const selection = ctx.get('agentDefaultModel')?.currentSelection?.()
  if (!llm || typeof llm.stream !== 'function') {
    return { text: '', error: '宿主没有提供模型服务。' }
  }
  if (!selection?.provider || !selection?.model) {
    return { text: '', error: '宿主还没有选择模型。' }
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  let text = ''
  let failure = ''

  try {
    const stream = llm.stream({
      provider: selection.provider,
      model: selection.model,
      system,
      messages: [{ role: 'user', content: [{ type: 'text', text: user }] }],
      signal: controller.signal,
    })
    for await (const chunk of stream) {
      if (!chunk) continue
      if (chunk.type === 'text-delta') text += chunk.text
      else if (chunk.type === 'finish' && chunk.reason?.kind !== 'stop' && chunk.reason?.kind !== 'tool-calls') {
        failure = chunk.reason?.failure?.message || '模型调用中断。'
      }
    }
  } catch (error) {
    failure = error?.name === 'AbortError' ? '模型调用超时。' : error?.message || '模型调用失败。'
  } finally {
    clearTimeout(timer)
  }

  if (!text.trim()) return { text: '', error: failure || '模型没有返回内容。' }
  return { text, error: failure }
}

/** Pull one JSON object out of a reply that may carry fences or prose. */
export function parseJsonObject(raw) {
  let text = String(raw || '').trim()
  if (!text) return null
  text = text.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim()
  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')
  if (start < 0 || end <= start) return null
  const slice = text.slice(start, end + 1)
  try {
    return JSON.parse(slice)
  } catch {
    try {
      return JSON.parse(slice.replace(/,\s*([}\]])/g, '$1'))
    } catch {
      return null
    }
  }
}
