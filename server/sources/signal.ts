import * as cheerio from "cheerio"
import type { NewsItem } from "@shared/types"

/**
 * 「信号台」新增信号源（2026-12 改造）
 *
 * 全部集中在本文件，源 id 一律以 `signal-` 前缀，避免与上游 id 冲突；
 * id 必须与 shared/pre-sources.ts 里的键完全一致，否则 /api/s 会判定为无效源。
 *
 * AI 看板（column: tech）
 *   signal-arxiv-ai     arXiv cs.AI 最新论文
 *   signal-openai        OpenAI 官方新闻
 *   signal-anthropic     Anthropic 官方 newsroom（无官方 RSS，解析列表页）
 *   signal-hn-show       Hacker News Show HN
 *   signal-ruanyifeng    阮一峰的网络日志
 *
 * 金融看板（column: finance）
 *   signal-cnbc          CNBC 头条
 *   signal-marketwatch   MarketWatch 头条
 *   signal-investing     Investing.com 快讯（国内直连 403，部署在境外节点可正常抓取）
 */

// ===== AI / 科技 =====

// arXiv 官方 RSS（http://export.arxiv.org/rss/cs.AI）在周末会返回空 feed，
// 因此改用官方 API（同样是 Atom），任何一天都有最新论文。
const arxivAI = defineRSSSource("https://export.arxiv.org/api/query?search_query=cat:cs.AI&sortBy=submittedDate&sortOrder=descending&max_results=30")

// OpenAI 官方新闻 RSS
const openai = defineRSSSource("https://openai.com/news/rss.xml")

// 阮一峰的网络日志（Atom）
const ruanyifeng = defineRSSSource("https://www.ruanyifeng.com/blog/atom.xml")

// Hacker News Show HN：HN 官方 /show.rss 在部分网络环境被 403，
// hnrss.org 支持 q= 过滤，等价于 Show HN 过滤。
const hnShow = defineRSSSource("https://hnrss.org/newest?q=show&points=100")

// Anthropic 官方博客没有可用 RSS（/engineering/rss.xml、/news/rss.xml 均 404），
// 改为解析其 newsroom 列表页（服务端渲染，可直接取到标题与链接）。
const anthropic = defineSource(async () => {
  const response: any = await myFetch("https://www.anthropic.com/news")
  const $ = cheerio.load(response)
  const seen = new Set<string>()
  const news: NewsItem[] = []

  $("a[href^='/news/']").each((_, el) => {
    const $el = $(el)
    const path = $el.attr("href") ?? ""
    const title = $el.find("h3").first().text().trim()
    if (!title || seen.has(path)) return
    seen.add(path)
    news.push({
      id: path,
      title,
      url: `https://www.anthropic.com${path}`,
    })
  })

  if (!news.length) throw new Error("Cannot fetch anthropic news")
  return news
})

// ===== 金融 =====

// CNBC 头条（官方 RSS）
const cnbc = defineRSSSource("https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=100003114")

// MarketWatch 头条（官方 RSS，Dow Jones 内容分发）
const marketwatch = defineRSSSource("https://feeds.content.dowjones.io/public/rss/mw_topstories")

// Investing.com 快讯（官方 RSS；国内出口 IP 会被 Cloudflare 403，境外节点正常）
const investing = defineRSSSource("https://www.investing.com/rss/news.rss")

// ===== 模型厂商官方动态 =====

// 阿里通义千问 Qwen：官方博客（GitHub Pages，Jekyll Atom feed）
const qwen = defineRSSSource("https://qwenlm.github.io/blog/index.xml")

// Google Gemini：blog.google 的 AI 分类官方 RSS
const gemini = defineRSSSource("https://blog.google/technology/ai/rss/")

// 月之暗面 Kimi：官网无 RSS，解析官方博客列表页（服务端渲染）
const kimi = defineSource(async () => {
  const response: any = await myFetch("https://www.kimi.com/en/blog/")
  const $ = cheerio.load(response)
  const seen = new Set<string>()
  const news: NewsItem[] = []

  $("a[href^='/en/blog/']").each((_, el) => {
    const $el = $(el)
    const path = $el.attr("href") ?? ""
    if (path === "/en/blog/" || seen.has(path)) return
    const title = $el.text().trim()
    if (!title) return
    seen.add(path)
    news.push({
      id: path,
      title,
      url: `https://www.kimi.com${path}`,
    })
  })

  if (!news.length) throw new Error("Cannot fetch kimi blog")
  return news
})

// MiniMax：官网无 RSS，解析官方 news 列表页（服务端渲染）
const minimax = defineSource(async () => {
  const response: any = await myFetch("https://www.minimaxi.com/news")
  const $ = cheerio.load(response)
  const seen = new Set<string>()
  const news: NewsItem[] = []

  $("a[href^='/blog/'], a[href^='/news/']").each((_, el) => {
    const $el = $(el)
    const path = $el.attr("href") ?? ""
    if (seen.has(path)) return
    const title = $el.text().trim()
    if (!title) return
    seen.add(path)
    news.push({
      id: path,
      title,
      url: `https://www.minimaxi.com${path}`,
    })
  })

  if (!news.length) throw new Error("Cannot fetch minimax news")
  return news
})

// 字节 Seed：博客列表页是纯客户端渲染（SSR 拿不到标题），
// 改用官方 sitemap.xml 取 /blog/ 条目与更新时间，标题由 slug 生成。
const seed = defineSource(async () => {
  const xml: any = await myFetch("https://seed.bytedance.com/sitemap.xml", { responseType: "text" })
  const news: NewsItem[] = []

  for (const block of String(xml).match(/<url>[\s\S]*?<\/url>/g) ?? []) {
    const loc = /<loc>([^<]+)<\/loc>/.exec(block)?.[1]
    if (!loc || !loc.includes("/blog/")) continue
    const lastmod = /<lastmod>([^<]+)<\/lastmod>/.exec(block)?.[1]
    const slug = loc.split("/blog/")[1] ?? ""
    const title = slug.replace(/-/g, " ").replace(/\b\w/g, c => c.toUpperCase())
    if (!title) continue
    news.push({
      id: loc,
      title,
      url: loc,
      pubDate: lastmod ? Date.parse(lastmod) : undefined,
    })
  }

  if (!news.length) throw new Error("Cannot fetch seed sitemap")
  return news.sort((a, b) => Number(b.pubDate ?? 0) - Number(a.pubDate ?? 0))
})

export default defineSource({
  "signal-arxiv-ai": arxivAI,
  "signal-openai": openai,
  "signal-anthropic": anthropic,
  "signal-hn-show": hnShow,
  "signal-ruanyifeng": ruanyifeng,
  "signal-cnbc": cnbc,
  "signal-marketwatch": marketwatch,
  "signal-investing": investing,
  "signal-qwen": qwen,
  "signal-gemini": gemini,
  "signal-kimi": kimi,
  "signal-minimax": minimax,
  "signal-seed": seed,
})
