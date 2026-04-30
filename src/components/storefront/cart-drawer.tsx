"use client"

import Image from "next/image"
import { useTranslations, useLocale } from "next-intl"
import { Link } from "@/i18n/routing"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useCartStore, type CartItem } from "@/lib/store/cart-store"
import { formatPrice } from "@/lib/utils"
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react"
import type { Locale } from "@/i18n/config"

const CartItemRow = ({ item, locale }: { item: CartItem; locale: Locale }) => {
  const t = useTranslations("Cart")
  const updateQuantity = useCartStore((s) => s.updateQuantity)
  const removeItem = useCartStore((s) => s.removeItem)
  const name = locale === "ja" ? item.nameJa : item.nameEn

  return (
    <div className="flex gap-3 py-3">
      <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-md bg-muted">
        <Image src={item.image} alt={name} fill className="object-cover" sizes="64px" />
      </div>
      <div className="flex flex-1 flex-col justify-between min-w-0">
        <div>
          <p className="text-sm font-medium leading-tight truncate">{name}</p>
          {(item.size || item.color) && (
            <p className="text-xs text-muted-foreground mt-0.5">
              {[item.size, item.color].filter(Boolean).join(" / ")}
            </p>
          )}
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              className="h-6 w-6"
              onClick={() => updateQuantity(item.productId, item.quantity - 1, item.size, item.color)}
              aria-label="Decrease quantity"
            >
              <Minus className="h-3 w-3" />
            </Button>
            <span className="w-6 text-center text-sm">{item.quantity}</span>
            <Button
              variant="outline"
              size="icon"
              className="h-6 w-6"
              onClick={() => updateQuantity(item.productId, item.quantity + 1, item.size, item.color)}
              disabled={item.quantity >= item.maxStock}
              aria-label="Increase quantity"
            >
              <Plus className="h-3 w-3" />
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">{formatPrice(item.price * item.quantity, locale)}</span>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-destructive hover:text-destructive"
              onClick={() => removeItem(item.productId, item.size, item.color)}
              aria-label={t("remove")}
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export const CartDrawer = () => {
  const t = useTranslations("Cart")
  const locale = useLocale() as Locale
  const isOpen = useCartStore((s) => s.isOpen)
  const closeCart = useCartStore((s) => s.closeCart)
  const items = useCartStore((s) => s.items)
  const getTotal = useCartStore((s) => s.getTotal)

  return (
    <Sheet open={isOpen} onOpenChange={(o) => !o && closeCart()}>
      <SheetContent className="flex flex-col w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5" />
            {t("title")} ({items.length} {t("items")})
          </SheetTitle>
          <SheetDescription className="sr-only">Your shopping cart items</SheetDescription>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
            <ShoppingBag className="h-16 w-16 text-muted-foreground/50" />
            <div>
              <p className="text-lg font-medium">{t("empty")}</p>
              <p className="text-sm text-muted-foreground">{t("emptyDesc")}</p>
            </div>
            <Button asChild onClick={closeCart}>
              <Link href="/products">{t("startShopping")}</Link>
            </Button>
          </div>
        ) : (
          <>
            <ScrollArea className="flex-1 -mx-6 px-6">
              <div className="divide-y">
                {items.map((item) => (
                  <CartItemRow
                    key={`${item.productId}-${item.size}-${item.color}`}
                    item={item}
                    locale={locale}
                  />
                ))}
              </div>
            </ScrollArea>

            <div className="border-t pt-4 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{t("subtotal")}</span>
                <span className="font-medium">{formatPrice(getTotal(), locale)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{t("shipping")}</span>
                <span className="font-medium text-emerald-600">{t("free")}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-base font-semibold">
                <span>{t("total")}</span>
                <span>{formatPrice(getTotal(), locale)}</span>
              </div>
              <Button asChild size="lg" className="w-full" onClick={closeCart}>
                <Link href="/checkout">{t("checkout")}</Link>
              </Button>
              <Button variant="outline" className="w-full" onClick={closeCart} asChild>
                <Link href="/products">{t("continueShopping")}</Link>
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
