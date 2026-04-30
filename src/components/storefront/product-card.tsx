"use client"

import Image from "next/image"
import { useLocale, useTranslations } from "next-intl"
import { Link } from "@/i18n/routing"
import { Badge } from "@/components/ui/badge"
import { ShoppingBag, Star } from "lucide-react"
import { useCartStore } from "@/lib/store/cart-store"
import { formatPrice, normalizeImageUrl, cn } from "@/lib/utils"
import type { Product } from "@/db/schema"
import type { Locale } from "@/i18n/config"

type Props = {
  product: Product
  avgRating?: number
  reviewCount?: number
}

export const ProductCard = ({ product, avgRating, reviewCount = 0 }: Props) => {
  const locale = useLocale() as Locale
  const t = useTranslations("Product")
  const addItem = useCartStore((s) => s.addItem)
  const openCart = useCartStore((s) => s.openCart)

  const name = locale === "ja" ? product.nameJa : product.nameEn
  const price = parseFloat(product.price)
  const compareAt = product.compareAtPrice ? parseFloat(product.compareAtPrice) : null
  const discount = compareAt ? Math.round(((compareAt - price) / compareAt) * 100) : 0
  const image = normalizeImageUrl(product.images[0])

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    addItem({
      productId: product.id,
      slug: product.slug,
      nameEn: product.nameEn,
      nameJa: product.nameJa,
      image,
      price,
      quantity: 1,
      size: product.sizes[0],
      color: product.colors[0],
      maxStock: product.stock,
    })
    openCart()
  }

  return (
    <Link href={`/products/${product.slug}`} className="group block">
      <div className="overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-border/70 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/10">
        <div className="relative aspect-[3/4] overflow-hidden bg-secondary">
          <Image
            src={image}
            alt={name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          {discount > 0 && (
            <Badge className="absolute left-3 top-3 rounded-full border-0 bg-[oklch(0.61_0.16_42)] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white">
              Save {discount}%
            </Badge>
          )}
          {product.stock === 0 && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/60">
              <span className="rounded-full bg-foreground px-4 py-2 text-xs font-semibold text-background">
                {t("outOfStock")}
              </span>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 translate-y-full p-3 transition-transform duration-300 group-hover:translate-y-0">
            <button
              className="flex w-full items-center justify-center gap-2 rounded-full bg-white px-4 py-3 text-xs font-semibold text-foreground shadow-lg shadow-black/15 transition hover:bg-background disabled:cursor-not-allowed disabled:opacity-60"
              onClick={handleQuickAdd}
              disabled={product.stock === 0}
              aria-label={t("addToCart")}
            >
              <ShoppingBag className="h-4 w-4" />
              {t("addToCart")}
            </button>
          </div>
        </div>
        <div className="space-y-2 p-4">
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-foreground">
            {name}
          </h3>
          {reviewCount > 0 && avgRating && (
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={cn(
                    "h-3 w-3",
                    i < Math.round(avgRating)
                      ? "fill-[oklch(0.72_0.13_70)] text-[oklch(0.72_0.13_70)]"
                      : "fill-border text-border"
                  )}
                />
              ))}
              <span className="text-xs text-muted-foreground">({reviewCount})</span>
            </div>
          )}
          <div className="flex items-baseline gap-2 pt-1">
            <span className="text-sm font-semibold text-foreground">
              {formatPrice(price, locale)}
            </span>
            {compareAt && (
              <span className="text-xs text-muted-foreground line-through">
                {formatPrice(compareAt, locale)}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}
