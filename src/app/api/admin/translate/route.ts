import { NextResponse } from "next/server"
import { z } from "zod"

const schema = z.object({
  text: z.string().min(1).max(5000),
  from: z.enum(["en", "ja"]),
  to: z.enum(["en", "ja"]),
})

const isJapanese = (text: string) =>
  /[\u3000-\u303F\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF\uFF00-\uFFEF]/.test(text)

const translateText = async (text: string, from: string, to: string): Promise<string> => {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${from}|${to}`
  const res = await fetch(url, { next: { revalidate: 3600 } })
  if (!res.ok) {
    throw new Error("Translation API error")
  }
  const data = await res.json()
  if (data.responseStatus !== 200) {
    throw new Error(data.responseDetails || "Translation failed")
  }
  return data.responseData.translatedText
}

export const POST = async (req: Request) => {
  try {
    const body = await req.json()
    const parsed = schema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 })
    }

    const { text, from, to } = parsed.data

    if (from === to) {
      return NextResponse.json({ translated: text })
    }

    const translated = await translateText(text, from, to)
    return NextResponse.json({ translated })
  } catch (err) {
    console.error("Translation error:", err)
    return NextResponse.json({ error: "Translation failed" }, { status: 500 })
  }
}
