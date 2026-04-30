"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { Languages, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

type TranslateDirection = "en-to-ja" | "ja-to-en"

type TranslateButtonProps = {
  sourceValue: string
  onTranslated: (translated: string) => void
  direction: TranslateDirection
  className?: string
  disabled?: boolean
}

export const TranslateButton = ({
  sourceValue,
  onTranslated,
  direction,
  className,
  disabled,
}: TranslateButtonProps) => {
  const [loading, setLoading] = useState(false)

  const from = direction === "en-to-ja" ? "en" : "ja"
  const to = direction === "en-to-ja" ? "ja" : "en"
  const label = direction === "en-to-ja" ? "EN → JA" : "JA → EN"
  const tooltip = direction === "en-to-ja" ? "Translate to Japanese" : "Translate to English"

  const handleTranslate = async () => {
    if (!sourceValue.trim() || loading) return
    setLoading(true)
    try {
      const res = await fetch("/api/admin/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: sourceValue, from, to }),
      })
      const data = await res.json()
      if (res.ok && data.translated) {
        onTranslated(data.translated)
      }
    } catch {
      // silently fail
    } finally {
      setLoading(false)
    }
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className={cn("h-7 gap-1.5 px-2 text-xs font-medium", className)}
          onClick={handleTranslate}
          disabled={disabled || !sourceValue.trim() || loading}
          aria-label={tooltip}
          tabIndex={0}
        >
          {loading ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <Languages className="h-3 w-3" />
          )}
          {label}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{tooltip}</TooltipContent>
    </Tooltip>
  )
}

type TranslateFieldPairProps = {
  enValue: string
  jaValue: string
  onEnChange: (value: string) => void
  onJaChange: (value: string) => void
}

export const TranslateFieldPair = ({
  enValue,
  jaValue,
  onEnChange,
  onJaChange,
}: TranslateFieldPairProps) => (
  <div className="flex items-center gap-1">
    <TranslateButton
      sourceValue={enValue}
      onTranslated={onJaChange}
      direction="en-to-ja"
    />
    <TranslateButton
      sourceValue={jaValue}
      onTranslated={onEnChange}
      direction="ja-to-en"
    />
  </div>
)
