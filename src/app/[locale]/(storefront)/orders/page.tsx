"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { useTranslations, useLocale } from "next-intl"
import { Link, useRouter } from "@/i18n/routing"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { formatPrice, formatDate } from "@/lib/utils"
import { Package, ShoppingBag } from "lucide-react"
import type { Locale } from "@/i18n/config"

const statusColors: Record<string, "default" | "secondary" | "success" | "warning" | "destructive"> = {
  pending: "warning",
  confirmed: "default",
  shipped: "secondary",
  delivered: "success",
  cancelled: "destructive",
}

const OrdersPage = () => {
  const t = useTranslations("Account")
  const locale = useLocale() as Locale
  const router = useRouter()
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/orders")
      .then((r) => {
        if (!r.ok) {
          router.push("/login")
          return null
        }
        return r.json()
      })
      .then((data) => {
        if (data) setOrders(data.orders || [])
      })
      .finally(() => setLoading(false))
  }, [router])

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-6 font-serif text-2xl font-bold sm:text-3xl">{t("orders")}</h1>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 gap-4 text-center">
          <Package className="h-16 w-16 text-muted-foreground/50" />
          <p className="text-lg font-medium">{t("noOrders")}</p>
          <Button asChild>
            <Link href="/products">
              <ShoppingBag className="mr-2 h-4 w-4" /> Start Shopping
            </Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order: any) => (
            <Card key={order.id}>
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <CardTitle className="text-base">Order #{order.id}</CardTitle>
                    <Badge variant={statusColors[order.status] || "default"}>
                      {order.status}
                    </Badge>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {formatDate(order.createdAt, locale)}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {order.items?.map((item: any) => (
                    <div key={item.id} className="flex items-center gap-3">
                      <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded bg-muted">
                        {item.productImage && (
                          <Image src={item.productImage} alt="" fill className="object-cover" sizes="40px" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm truncate">
                          {locale === "ja" ? item.productNameJa : item.productNameEn}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          x{item.quantity}
                          {item.size && ` / ${item.size}`}
                          {item.color && ` / ${item.color}`}
                        </p>
                      </div>
                      <span className="text-sm">{formatPrice(parseFloat(item.price) * item.quantity, locale)}</span>
                    </div>
                  ))}
                </div>
                <Separator className="my-3" />
                <div className="flex justify-between font-medium">
                  <span>Total</span>
                  <span>{formatPrice(parseFloat(order.total), locale)}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

export default OrdersPage
