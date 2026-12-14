/**
 * 食谱文本分析接口。
 * 后端接入后返回：{ data: { ingredients: string[], steps: string[] } }。
 * 当前开发预览在接口不可用时使用同结构的本地解析结果。
 */
export async function analyzeRecipeImport(text) {
  try {
    const response = await fetch('/api/diary-kitchen/recipes/text-analysis', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    })
    if (!response.ok) throw new Error('analysis service unavailable')
    const payload = await response.json()
    const result = payload?.data || payload
    if (Array.isArray(result?.ingredients) && Array.isArray(result?.steps)) return result
    throw new Error('invalid analysis result')
  } catch {
    return parseRecipeTextLocally(text)
  }
}

function parseRecipeTextLocally(text) {
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean)
  const ingredients = []
  const steps = []
  let section = 'ingredients'
  lines.forEach((line) => {
    if (/^(食材|配料|原料)[：:]?$/i.test(line)) { section = 'ingredients'; return }
    if (/^(步骤|做法|制作方法)[：:]?$/i.test(line)) { section = 'steps'; return }
    const cleaned = line.replace(/^[-•*]\s*/, '').replace(/^\d+[.、)]\s*/, '')
    if (!cleaned) return
    if (/^第?\d+步/.test(line) || /^\d+[.、)]/.test(line)) steps.push(cleaned)
    else if (section === 'steps') steps.push(cleaned)
    else ingredients.push(cleaned)
  })
  return { ingredients, steps }
}
