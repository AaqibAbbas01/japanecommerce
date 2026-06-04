"use client"

import { useState, useEffect, useRef } from "react"
import { useTranslations, useLocale } from "next-intl"
import Image from "next/image"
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
  Settings,
  X,
} from "lucide-react"

type SessionUser = { userId: number; email: string; name: string; role: "customer" | "admin" } | null

const navLinks = [
  { href: "/products", label: "New Arrivals" },
  { href: "/categories/sarees", label: "Sarees" },
  { href: "/categories/lehengas", label: "Lehengas" },
  { href: "/categories/kurtas", label: "Kurtas" },
  { href: "/categories/mens-ethnic", label: "Menswear" },
  { href: "/categories/kimonos", label: "Occasionwear" },
  { href: "/categories/accessories", label: "Accessories" },
  { href: "/about", label: "About" },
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
      <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 bg-primary px-4 py-2 text-center text-[11px] font-semibold uppercase leading-5 tracking-[0.18em] text-primary-foreground">
        <span>Timeless Ethnic. Modern Grace</span>
        <span aria-hidden="true">/</span>
        <Link href="/products" className="underline underline-offset-4 decoration-white/50 transition hover:decoration-white">
          Explore the collection
        </Link>
      </div>

      {/* Main header */}
      <header className="border-b border-border/80 bg-background/95 shadow-sm shadow-black/[0.03] backdrop-blur">
        <div className="relative mx-auto flex h-[4.75rem] w-full max-w-[1440px] items-center justify-center gap-4 px-4 sm:px-6 lg:justify-start lg:px-8">

          {/* Mobile hamburger */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="absolute left-4 rounded-full hover:bg-secondary lg:static lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80 border-r border-border bg-background p-0">
              <SheetHeader className="border-b border-border px-6 pb-4 pt-6">
                <SheetTitle className="text-left text-xl font-semibold">
                  Naaz Indocraft
                </SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="block border-b border-border px-6 py-4 text-sm font-semibold hover:text-[oklch(0.61_0.16_42)]"
                  >
                    {link.label}
                  </Link>
                ))}
                <div className="mt-4 px-6 space-y-3">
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
          <Link href="/" className="shrink-0">
            <Image
              src="/naaz-indocraft-logo.svg"
              alt="Naaz Indocraft"
              width={142}
              height={72}
              priority
              className="h-12 w-auto sm:h-14"
            />
            <span className="sr-only">Home</span>
          </Link>

          <form
            onSubmit={handleSearch}
            className="hidden h-10 w-[min(24vw,280px)] items-center gap-2 rounded-full border border-border bg-white px-4 shadow-sm lg:flex"
          >
            <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
            <input
              type="search"
              placeholder="Search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              aria-label="Search"
            />
          </form>

          {/* Desktop nav */}
          <nav className="hidden flex-1 items-center justify-center gap-0 lg:flex">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-full px-3 py-2 text-sm font-medium transition hover:bg-secondary/70 hover:text-[oklch(0.61_0.16_42)]"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right actions */}
          <div className="absolute right-4 flex items-center gap-0.5 lg:static lg:ml-0">
            {/* Search */}
            {searchOpen ? (
              <form
                onSubmit={handleSearch}
                className="flex h-10 items-center gap-2 rounded-full border border-border bg-white px-3 shadow-sm lg:hidden"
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
                className="rounded-full hover:bg-secondary lg:hidden"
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
            <Button variant="ghost" size="icon" asChild className="hidden rounded-full hover:bg-secondary sm:inline-flex" aria-label={t("wishlist")}>
              <Link href="/wishlist">
                <Heart className="h-5 w-5" />
              </Link>
            </Button>

            {/* Cart */}
            <Button
              variant="ghost"
              size="icon"
              className="relative hidden rounded-full hover:bg-secondary sm:inline-flex"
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
