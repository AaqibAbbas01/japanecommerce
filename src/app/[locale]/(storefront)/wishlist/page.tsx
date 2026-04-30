"use client"

import { useEffect, useState } from "react"
import { useTranslations, useLocale } from "next-intl"
import { Link, useRouter } from "@/i18n/routing"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ProductCard } from "@/components/storefront/product-card"
import { Heart, ShoppingBag } from "lucide-react"
import type { Locale } from "@/i18n/config"
import type { Product } from "@/db/schema"

const WishlistPage = () => {
  const t = useTranslations("Account")
  const locale = useLocale() as Locale
  const router = useRouter()
  const [items, setItems] = useState<{ product: Product }[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/wishlist")
      .then((r) => {
        if (!r.ok) {
          router.push("/login")
          return null
        }
        return r.json()
      })
      .then((data) => {
        if (data) setItems(data.items || [])
      })
      .finally(() => setLoading(false))
  }, [router])

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <Skeleton className="h-8 w-48 mb-6" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="aspect-[3/4] rounded-lg" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-6 font-serif text-2xl font-bold sm:text-3xl">{t("wishlist")}</h1>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 gap-4 text-center">
          <Heart className="h-16 w-16 text-muted-foreground/50" />
          <p className="text-lg font-medium">Your wishlist is empty</p>
          <Button asChild>
            <Link href="/products">
              <ShoppingBag className="mr-2 h-4 w-4" /> Explore Products
            </Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <ProductCard key={item.product.id} product={item.product} />
          ))}
        </div>
      )}
    </div>
  )
}

export default WishlistPage
