"use client"

import { useState } from "react"
import Image from "next/image"
import { useLocale, useTranslations } from "next-intl"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useCartStore } from "@/lib/store/cart-store"
import { formatPrice, normalizeImageUrl, cn } from "@/lib/utils"
import { ShoppingBag, Heart, Minus, Plus, Star } from "lucide-react"
import type { Product, Category } from "@/db/schema"
import type { Locale } from "@/i18n/config"

type ReviewItem = {
  id: number
  rating: number
  comment: string | null
  createdAt: Date
  userName: string | null
}

type Props = {
  product: Product
  category: Category | null
  reviews: ReviewItem[]
}

export const ProductDetail = ({ product, category, reviews }: Props) => {
  const locale = useLocale() as Locale
  const t = useTranslations("Product")
  const addItem = useCartStore((s) => s.addItem)
  const openCart = useCartStore((s) => s.openCart)

  const [selectedImage, setSelectedImage] = useState(0)
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || "")
  const [selectedColor, setSelectedColor] = useState(product.colors[0] || "")
  const [quantity, setQuantity] = useState(1)

  const name = locale === "ja" ? product.nameJa : product.nameEn
  const description = locale === "ja" ? product.descriptionJa : product.descriptionEn
  const fabric = locale === "ja" ? product.fabricJa : product.fabricEn
  const categoryName = category ? (locale === "ja" ? category.nameJa : category.nameEn) : ""
  const price = parseFloat(product.price)
  const compareAt = product.compareAtPrice ? parseFloat(product.compareAtPrice) : null
  const discount = compareAt ? Math.round(((compareAt - price) / compareAt) * 100) : 0
  const images = product.images.length > 0 ? product.images.map((image) => normalizeImageUrl(image)) : ["/placeholder.svg"]
  const avgRating = reviews.length > 0
    ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
    : 0

  const handleAddToCart = () => {
    addItem({
      productId: product.id,
      slug: product.slug,
      nameEn: product.nameEn,
      nameJa: product.nameJa,
      image: images[0],
      price,
      quantity,
      size: selectedSize || undefined,
      color: selectedColor || undefined,
      maxStock: product.stock,
    })
    openCart()
  }

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      {/* Images */}
      <div className="space-y-3">
        <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
          <Image
            src={images[selectedImage]}
            alt={name}
            fill
            className="object-cover"
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
          {discount > 0 && (
            <Badge className="absolute left-4 top-4 rounded-full border-0 bg-[oklch(0.61_0.16_42)] px-3 py-1 text-white">
              Save {discount}%
            </Badge>
          )}
        </div>
        {images.length > 1 && (
          <div className="flex gap-2 overflow-x-auto">
            {images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedImage(idx)}
                className={cn(
                  "relative h-20 w-20 shrink-0 overflow-hidden rounded-md border-2 transition-colors",
                  selectedImage === idx ? "border-primary" : "border-transparent"
                )}
                aria-label={`View image ${idx + 1}`}
              >
                <Image src={img} alt="" fill className="object-cover" sizes="80px" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="space-y-6">
        {categoryName && (
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[oklch(0.61_0.16_42)]">{categoryName}</p>
        )}
        <h1 className="text-3xl font-semibold leading-tight sm:text-4xl">{name}</h1>

        {reviews.length > 0 && (
          <div className="flex items-center gap-2">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={cn(
                    "h-4 w-4",
                    i < Math.round(avgRating) ? "fill-[oklch(0.72_0.13_70)] text-[oklch(0.72_0.13_70)]" : "fill-border text-border"
                  )}
                />
              ))}
            </div>
            <span className="text-sm text-muted-foreground">
              ({reviews.length} {t("reviews").toLowerCase()})
            </span>
          </div>
        )}

        <div className="flex items-baseline gap-3">
          <span className="text-3xl font-semibold text-foreground">{formatPrice(price, locale)}</span>
          {compareAt && (
            <span className="text-lg text-muted-foreground line-through">
              {formatPrice(compareAt, locale)}
            </span>
          )}
        </div>

        <Separator className="bg-border" />

        {/* Size */}
        {product.sizes.length > 0 && (
          <div>
            <Label>{t("size")}</Label>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={cn(
                    "rounded-full border px-4 py-2.5 text-sm font-medium transition-colors",
                    selectedSize === size
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-white hover:border-primary/50"
                  )}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Color */}
        {product.colors.length > 0 && (
          <div>
            <Label>{t("color")}: <span className="font-semibold">{selectedColor}</span></Label>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.colors.map((color) => (
                <button
                  key={color}
                  onClick={() => setSelectedColor(color)}
                  className={cn(
                    "rounded-full border px-4 py-2.5 text-sm font-medium transition-colors",
                    selectedColor === color
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-white hover:border-primary/50"
                  )}
                >
                  {color}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Quantity */}
        <div>
          <Label>{t("quantity")}</Label>
          <div className="mt-2 flex items-center gap-3">
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              disabled={quantity <= 1}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-white transition-colors hover:border-primary/50 disabled:opacity-40"
              aria-label="Decrease"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-12 text-center text-lg font-semibold">{quantity}</span>
            <button
              onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
              disabled={quantity >= product.stock}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-white transition-colors hover:border-primary/50 disabled:opacity-40"
              aria-label="Increase"
            >
              <Plus className="h-4 w-4" />
            </button>
            <span className={cn(
              "ml-2 rounded-full px-3 py-1 text-xs font-semibold",
              product.stock > 0 ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"
            )}>
              {product.stock > 0 ? `${t("inStock")} (${product.stock})` : t("outOfStock")}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            className="flex flex-1 items-center justify-center gap-2 rounded-full bg-primary py-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
            onClick={handleAddToCart}
            disabled={product.stock === 0}
          >
            <ShoppingBag className="h-5 w-5" />
            {t("addToCart")}
          </button>
          <button
            className="flex h-14 w-14 items-center justify-center rounded-full border border-border bg-white transition-colors hover:border-primary/50"
            aria-label={t("addToWishlist")}
          >
            <Heart className="h-5 w-5" />
          </button>
        </div>

        {fabric && (
          <div className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">{t("fabric")}:</span> {fabric}
          </div>
        )}

        <Separator className="bg-border" />

        {/* Tabs: Description + Reviews */}
        <Tabs defaultValue="description" className="w-full">
          <TabsList className="w-full bg-transparent border-b border-[#e5e5e5] rounded-none h-auto p-0 gap-0">
            <TabsTrigger
              value="description"
              className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent data-[state=active]:shadow-none text-xs font-bold uppercase tracking-widest py-3"
            >
              {t("description")}
            </TabsTrigger>
            <TabsTrigger
              value="reviews"
              className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent data-[state=active]:shadow-none text-xs font-bold uppercase tracking-widest py-3"
            >
              {t("reviews")} ({reviews.length})
            </TabsTrigger>
          </TabsList>
          <TabsContent value="description" className="pt-4">
            <p className="text-sm leading-relaxed text-[#757575] whitespace-pre-line">
              {description}
            </p>
          </TabsContent>
          <TabsContent value="reviews" className="pt-4 space-y-4">
            {reviews.length === 0 ? (
              <p className="text-sm text-[#757575]">{t("noReviews")}</p>
            ) : (
              reviews.map((review) => (
                <div key={review.id} className="border border-[#e5e5e5] p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={cn(
                              "h-3.5 w-3.5",
                              i < review.rating ? "fill-black text-black" : "fill-[#e5e5e5] text-[#e5e5e5]"
                            )}
                          />
                        ))}
                      </div>
                      <span className="text-sm font-bold">{review.userName || "Anonymous"}</span>
                    </div>
                    <span className="text-xs text-[#757575]">
                      {new Date(review.createdAt).toLocaleDateString(locale === "ja" ? "ja-JP" : "en-US")}
                    </span>
                  </div>
                  {review.comment && (
                    <p className="text-sm text-[#757575]">{review.comment}</p>
                  )}
                </div>
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

const Label = ({ children }: { children: React.ReactNode }) => (
  <p className="text-sm font-medium">{children}</p>
)
