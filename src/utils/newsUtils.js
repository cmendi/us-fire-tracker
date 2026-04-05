/**
 * Fetch latest news articles for a fire using Google News RSS → rss2json.
 * No API key required. Updates as soon as Google News indexes a new article.
 */
const MAX_AGE_HOURS = 48

const STATE_NAMES = {
  'US-AL':'Alabama','US-AK':'Alaska','US-AZ':'Arizona','US-AR':'Arkansas',
  'US-CA':'California','US-CO':'Colorado','US-CT':'Connecticut','US-DE':'Delaware',
  'US-FL':'Florida','US-GA':'Georgia','US-HI':'Hawaii','US-ID':'Idaho',
  'US-IL':'Illinois','US-IN':'Indiana','US-IA':'Iowa','US-KS':'Kansas',
  'US-KY':'Kentucky','US-LA':'Louisiana','US-ME':'Maine','US-MD':'Maryland',
  'US-MA':'Massachusetts','US-MI':'Michigan','US-MN':'Minnesota','US-MS':'Mississippi',
  'US-MO':'Missouri','US-MT':'Montana','US-NE':'Nebraska','US-NV':'Nevada',
  'US-NH':'New Hampshire','US-NJ':'New Jersey','US-NM':'New Mexico','US-NY':'New York',
  'US-NC':'North Carolina','US-ND':'North Dakota','US-OH':'Ohio','US-OK':'Oklahoma',
  'US-OR':'Oregon','US-PA':'Pennsylvania','US-RI':'Rhode Island','US-SC':'South Carolina',
  'US-SD':'South Dakota','US-TN':'Tennessee','US-TX':'Texas','US-UT':'Utah',
  'US-VT':'Vermont','US-VA':'Virginia','US-WA':'Washington','US-WV':'West Virginia',
  'US-WI':'Wisconsin','US-WY':'Wyoming',
}

export async function fetchFireNews(fireName, stateCode) {
  // Only return articles from the last 48 hours
  const cutoff = new Date(Date.now() - MAX_AGE_HOURS * 60 * 60 * 1000)
  const afterDate = cutoff.toISOString().slice(0, 10) // YYYY-MM-DD

  // Include state name in query so results are geographically relevant
  const stateName = stateCode ? (STATE_NAMES[stateCode] || stateCode.replace('US-', '')) : null
  const stateClause = stateName ? ` "${stateName}"` : ''
  const query = encodeURIComponent(`"${fireName}" wildfire${stateClause} after:${afterDate}`)
  const rssUrl = encodeURIComponent(
    `https://news.google.com/rss/search?q=${query}&hl=en-US&gl=US&ceid=US:en`
  )

  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 10_000)

    const res = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${rssUrl}`, {
      signal: controller.signal,
    })
    clearTimeout(timeout)

    if (!res.ok) return { articles: [] }
    const data = await res.json()
    if (data.status !== 'ok') return { articles: [] }

    const cutoffMs = cutoff.getTime()

    const fireKeywords = /wildfire|wild fire|wildland|fire department|fire crews|evacuation|evacuate|containment|contained|acres burned|brush fire|forest fire|blaze|inferno|fire behavior|fire spread|fire perimeter/i

    const articles = (data.items ?? [])
      .filter((item) => new Date(item.pubDate).getTime() >= cutoffMs)
      .filter((item) => fireKeywords.test(item.title) || fireKeywords.test(item.description ?? ''))
      .sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate)) // newest first
      .slice(0, 5)
      .map((item) => ({
        title: item.title,
        url: item.link,
        source: item.author || extractDomain(item.link),
        publishedAt: item.pubDate,
      }))

    return { articles }
  } catch {
    return { articles: [] }
  }
}

/**
 * Format a date string as a relative time label, e.g. "3h ago"
 */
export function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60_000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}

/**
 * Build the HTML string to inject into the popup's news container.
 */
export function buildNewsHtml(articles) {
  return articles
    .map(
      (a) => `
    <a href="${escHtml(a.url)}" target="_blank" rel="noopener noreferrer" class="news-article">
      <div class="news-article-title">${escHtml(a.title)}</div>
      <div class="news-article-meta">${escHtml(a.source)} &middot; ${timeAgo(a.publishedAt)}</div>
    </a>`
    )
    .join('')
}

function extractDomain(url) {
  try { return new URL(url).hostname.replace('www.', '') } catch { return '' }
}

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}
