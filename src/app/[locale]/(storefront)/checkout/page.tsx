"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { useTranslations, useLocale } from "next-intl"
import { useRouter } from "@/i18n/routing"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { useCartStore } from "@/lib/store/cart-store"
import { formatPrice } from "@/lib/utils"
import { toast } from "@/hooks/use-toast"
import type { Locale } from "@/i18n/config"

const CheckoutPage = () => {
  const t = useTranslations("Checkout")
  const ct = useTranslations("Cart")
  const locale = useLocale() as Locale
  const router = useRouter()
  const items = useCartStore((s) => s.items)
  const getTotal = useCartStore((s) => s.getTotal)
  const clearCart = useCartStore((s) => s.clearCart)
  const [loading, setLoading] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  const [form, setForm] = useState({
    name: "",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "",
  })

  const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shippingAddress: form,
          items: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            size: i.size,
            color: i.color,
          })),
        }),
      })
      if (!res.ok) {
        const data = await res.json()
        if (data.error === "UNAUTHORIZED") {
          toast({ title: "Please sign in to checkout", variant: "destructive" })
          router.push("/login")
          return
        }
        throw new Error(data.error || "Failed")
      }
      const data = await res.json()
      clearCart()
      toast({ title: `Order #${data.order.id} placed successfully!` })
      router.push("/orders")
    } catch (err) {
      toast({ title: "Failed to place order", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  if (!mounted) return null

  if (items.length === 0) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-muted-foreground">{ct("empty")}</p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-8 font-serif text-2xl font-bold sm:text-3xl">{t("title")}</h1>
      <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-3">
        {/* Shipping Form */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>{t("shippingAddress")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">{t("fullName")}</Label>
                  <Input id="name" value={form.name} onChange={handleChange("name")} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">{t("phone")}</Label>
                  <Input id="phone" value={form.phone} onChange={handleChange("phone")} required />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="line1">{t("address")}</Label>
                <Input id="line1" value={form.line1} onChange={handleChange("line1")} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="line2">{t("addressLine2")}</Label>
                <Input id="line2" value={form.line2} onChange={handleChange("line2")} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="city">{t("city")}</Label>
                  <Input id="city" value={form.city} onChange={handleChange("city")} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="state">{t("state")}</Label>
                  <Input id="state" value={form.state} onChange={handleChange("state")} required />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="postalCode">{t("postalCode")}</Label>
                  <Input id="postalCode" value={form.postalCode} onChange={handleChange("postalCode")} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="country">{t("country")}</Label>
                  <Input id="country" value={form.country} onChange={handleChange("country")} required />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Order Summary */}
        <div>
          <Card className="sticky top-20">
            <CardHeader>
              <CardTitle>{t("orderSummary")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {items.map((item) => {
                const name = locale === "ja" ? item.nameJa : item.nameEn
                return (
                  <div key={`${item.productId}-${item.size}-${item.color}`} className="flex gap-3">
                    <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded bg-muted">
                      <Image src={item.image} alt={name} fill className="object-cover" sizes="48px" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm truncate">{name}</p>
                      <p className="text-xs text-muted-foreground">x{item.quantity}</p>
                    </div>
                    <span className="text-sm font-medium">{formatPrice(item.price * item.quantity, locale)}</span>
                  </div>
                )
              })}
              <Separator />
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{ct("subtotal")}</span>
                <span>{formatPrice(getTotal(), locale)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{ct("shipping")}</span>
                <span className="text-emerald-600">{ct("free")}</span>
              </div>
              <Separator />
              <div className="flex justify-between font-semibold">
                <span>{ct("total")}</span>
                <span>{formatPrice(getTotal(), locale)}</span>
              </div>
              <Button type="submit" size="lg" className="w-full" disabled={loading}>
                {loading ? t("processing") : t("placeOrder")}
              </Button>
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  )
}

export default CheckoutPage
