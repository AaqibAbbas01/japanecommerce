"use client"

import { useState, useEffect, useRef } from "react"
import { useTranslations, useLocale } from "next-intl"
import { Link, useRouter, usePathname } from "@/i18n/routing"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { useCartStore } from "@/lib/store/cart-store"
import { localeFlags, type Locale } from "@/i18n/config"
import {
  Search,
  ShoppingBag,
  Heart,
  User,
  Menu,
  Globe,
  LogOut,
  Package,
  Settings,
  X,
  ChevronDown,
} from "lucide-react"
import { cn } from "@/lib/utils"

type SessionUser = { userId: number; email: string; name: string; role: "customer" | "admin" } | null

const womenLinks = [
  { href: "/categories/sarees", label: "Sarees" },
  { href: "/categories/lehengas", label: "Lehengas" },
  { href: "/categories/kurtas", label: "Kurtas" },
]

const navLinks = [
  { href: "/products", label: "New Arrivals" },
  { href: "/categories/mens-ethnic", label: "Menswear" },
  { label: "Women", children: womenLinks },
  { href: "/categories/kimonos", label: "Occasionwear" },
  { href: "/categories/accessories", label: "Accessories" },
  { href: "/products?sort=price-asc", label: "Private Sale", highlight: true },
]

export const Header = () => {
  const t = useTranslations("Nav")
  const locale = useLocale() as Locale
  const router = useRouter()
  const pathname = usePathname()
  const [user, setUser] = useState<SessionUser>(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [mobileOpen, setMobileOpen] = useState(false)
  const [womenOpen, setWomenOpen] = useState(false)
  const searchRef = useRef<HTMLInputElement>(null)
  const openCart = useCartStore((s) => s.openCart)
  const itemCount = useCartStore((s) => s.getItemCount())

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setUser(d.user))
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus()
  }, [searchOpen])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
      setSearchQuery("")
      setSearchOpen(false)
    }
  }

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" })
    setUser(null)
    router.push("/")
  }

  const switchLocale = (newLocale: Locale) => {
    document.cookie = `NEXT_LOCALE=${newLocale}; path=/; max-age=${60 * 60 * 24 * 365}`
    router.replace(pathname, { locale: newLocale })
  }

  return (
    <div className="sticky top-0 z-40 w-full">
      {/* Announcement bar */}
      <div className="bg-[oklch(0.23_0.043_55)] px-4 py-2 text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-white">
        Complimentary shipping over Rs. 2,000&nbsp;&nbsp;/&nbsp;&nbsp;
        <Link href="/products" className="underline underline-offset-4 decoration-white/50 transition hover:decoration-white">
          Shop the edit
        </Link>
      </div>

      {/* Main header */}
      <header className="border-b border-border/80 bg-background/95 shadow-sm shadow-black/[0.03] backdrop-blur">
        <div className="mx-auto flex h-[4.5rem] max-w-[1440px] items-center gap-4 px-4 sm:px-6 lg:px-8">

          {/* Mobile hamburger */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full hover:bg-secondary lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80 border-r border-border bg-background p-0">
              <SheetHeader className="border-b border-border px-6 pb-4 pt-6">
                <SheetTitle className="text-left text-xl font-semibold">
                  Ethnique
                </SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col">
                {navLinks.map((link) =>
                  link.children ? (
                    <div key={link.label}>
                      <button
                        className="flex w-full items-center justify-between border-b border-border px-6 py-4 text-sm font-semibold"
                        onClick={() => setWomenOpen(!womenOpen)}
                      >
                        {link.label}
                        <ChevronDown className={cn("h-4 w-4 transition-transform", womenOpen && "rotate-180")} />
                      </button>
                      {womenOpen && (
                        <div className="bg-secondary/70">
                          {link.children.map((child) => (
                            <Link
                              key={child.href}
                              href={child.href}
                              onClick={() => setMobileOpen(false)}
                              className="block px-8 py-3 text-sm text-muted-foreground hover:text-foreground"
                            >
                              {child.label}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <Link
                      key={link.href}
                      href={link.href!}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "block border-b border-border px-6 py-4 text-sm font-semibold",
                        link.highlight ? "text-[oklch(0.61_0.16_42)]" : "hover:text-[oklch(0.61_0.16_42)]"
                      )}
                    >
                      {link.label}
                    </Link>
                  )
                )}
                <div className="mt-4 px-6 space-y-3">
                  <Link
                    href="/orders"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 text-sm font-medium"
                  >
                    <Package className="h-4 w-4" />
                    {t("myOrders")}
                  </Link>
                  <Link
                    href="/wishlist"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 text-sm font-medium"
                  >
                    <Heart className="h-4 w-4" />
                    {t("wishlist")}
                  </Link>
                </div>
              </nav>
            </SheetContent>
          </Sheet>

          {/* Logo */}
          <Link href="/" className="mr-4 shrink-0">
            <span className="select-none text-2xl font-semibold leading-none">
              Ethnique
            </span>
            <span className="sr-only">Home</span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-0 flex-1">
            {navLinks.map((link) =>
              link.children ? (
                <DropdownMenu key={link.label}>
                  <DropdownMenuTrigger asChild>
                    <button className="flex items-center gap-1 rounded-full px-3 py-2 text-sm font-medium transition hover:bg-secondary/70 hover:text-[oklch(0.61_0.16_42)]">
                      {link.label}
                      <ChevronDown className="h-3.5 w-3.5 mt-0.5" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-48 rounded-lg border-border shadow-xl shadow-black/10">
                    {link.children.map((child) => (
                      <DropdownMenuItem key={child.href} asChild>
                        <Link href={child.href} className="w-full cursor-pointer text-sm py-2.5">
                          {child.label}
                        </Link>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Link
                  key={link.href}
                  href={link.href!}
                  className={cn(
                    "rounded-full px-3 py-2 text-sm font-medium transition hover:bg-secondary/70 hover:text-[oklch(0.61_0.16_42)]",
                    link.highlight && "font-semibold text-[oklch(0.61_0.16_42)]"
                  )}
                >
                  {link.label}
                </Link>
              )
            )}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-0.5 ml-auto lg:ml-0">
            {/* Search */}
            {searchOpen ? (
              <form
                onSubmit={handleSearch}
                className="flex h-10 items-center gap-2 rounded-full border border-border bg-white px-3 shadow-sm"
              >
                <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
                <input
                  ref={searchRef}
                  type="search"
                  placeholder="Search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-48 bg-transparent text-sm outline-none placeholder:text-muted-foreground sm:w-64"
                  aria-label="Search"
                />
                <button
                  type="button"
                  onClick={() => { setSearchOpen(false); setSearchQuery("") }}
                  className="shrink-0"
                  aria-label="Close search"
                >
                  <X className="h-4 w-4" />
                </button>
              </form>
            ) : (
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full hover:bg-secondary"
                onClick={() => setSearchOpen(true)}
                aria-label="Search"
              >
                <Search className="h-5 w-5" />
              </Button>
            )}

            {/* Language */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="hidden rounded-full hover:bg-secondary sm:flex" aria-label="Language">
                  <Globe className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="rounded-lg border-border shadow-xl shadow-black/10">
                <DropdownMenuItem onClick={() => switchLocale("en")} className="cursor-pointer">
                  {localeFlags.en} English
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => switchLocale("ja")} className="cursor-pointer">
                  {localeFlags.ja} 日本語
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Wishlist */}
            <Button variant="ghost" size="icon" asChild className="rounded-full hover:bg-secondary" aria-label={t("wishlist")}>
              <Link href="/wishlist">
                <Heart className="h-5 w-5" />
              </Link>
            </Button>

            {/* Cart */}
            <Button
              variant="ghost"
              size="icon"
              className="relative rounded-full hover:bg-secondary"
              onClick={openCart}
              aria-label={t("cart")}
            >
              <ShoppingBag className="h-5 w-5" />
              {itemCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-black text-[10px] font-bold text-white">
                  {itemCount}
                </span>
              )}
            </Button>

            {/* User */}
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-full hover:bg-secondary" aria-label={t("account")}>
                    <User className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 rounded-lg border-border shadow-xl shadow-black/10">
                  <div className="border-b border-border px-3 py-2">
                    <p className="text-sm font-bold">{user.name}</p>
                    <p className="text-xs text-muted-foreground">{user.email}</p>
                  </div>
                  <DropdownMenuItem asChild>
                    <Link href="/orders" className="w-full cursor-pointer py-2.5">
                      <Package className="mr-2 h-4 w-4" />
                      {t("myOrders")}
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/wishlist" className="w-full cursor-pointer py-2.5">
                      <Heart className="mr-2 h-4 w-4" />
                      {t("wishlist")}
                    </Link>
                  </DropdownMenuItem>
                  {user.role === "admin" && (
                    <DropdownMenuItem asChild>
                      <a href="/admin" className="w-full cursor-pointer py-2.5">
                        <Settings className="mr-2 h-4 w-4" />
                        {t("admin")}
                      </a>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator className="bg-border" />
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="cursor-pointer py-2.5 text-red-600"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    {t("logout")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                asChild
                className="hidden rounded-full px-4 text-sm font-medium hover:bg-secondary sm:flex"
              >
                <Link href="/login">{t("login")}</Link>
              </Button>
            )}
          </div>
        </div>
      </header>
    </div>
  )
}
