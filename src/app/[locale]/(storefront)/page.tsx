import { getTranslations, setRequestLocale } from "next-intl/server"
import { Link } from "@/i18n/routing"
import { getDb } from "@/db"
import { products, categories, reviews } from "@/db/schema"
import { eq, desc, avg, count } from "drizzle-orm"
import { ProductCard } from "@/components/storefront/product-card"
import { ArrowRight, BadgeCheck, Clock, Gem, Mail, Scissors, Sparkles, Truck, Users } from "lucide-react"
import Image from "next/image"
import type { Locale } from "@/i18n/config"
import { normalizeImageUrl } from "@/lib/utils"

const HomePage = async ({ params }: { params: Promise<{ locale: string }> }) => {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations("Home")
  const db = getDb()

  const featuredProducts = await db
    .select()
    .from(products)
    .where(eq(products.isFeatured, true))
    .orderBy(desc(products.createdAt))
    .limit(8)

  const productReviews = await db
    .select({
      productId: reviews.productId,
      avgRating: avg(reviews.rating),
      reviewCount: count(reviews.id),
    })
    .from(reviews)
    .where(eq(reviews.isApproved, true))
    .groupBy(reviews.productId)

  const reviewMap = new Map(
    productReviews.map((r) => [r.productId, { avg: parseFloat(r.avgRating || "0"), count: Number(r.reviewCount) }])
  )

  const activeCategories = await db
    .select()
    .from(categories)
    .where(eq(categories.isActive, true))
    .orderBy(categories.sortOrder)

  return (
    <div className="bg-background">
      <section className="border-b border-border/80 bg-card">
        <div className="mx-auto grid max-w-[1440px] gap-6 px-4 py-6 sm:grid-cols-3 sm:px-6 lg:grid-cols-4 lg:px-8">
          {[
            { icon: Truck, title: "Careful delivery", body: "Reliable dispatch for every handcrafted order" },
            { icon: BadgeCheck, title: "Quality checked", body: "Every piece is reviewed before it reaches you" },
            { icon: Gem, title: "Heritage details", body: "Traditional craft translated for modern wardrobes" },
            { icon: Clock, title: "Responsive help", body: "Personal support for sizing and enquiries" },
          ].map((item) => (
            <div key={item.title} className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                <item.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold">{item.title}</p>
                <p className="text-xs text-muted-foreground">{item.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="mx-auto max-w-[1440px] px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-10 flex items-end justify-between gap-6">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-accent">{t("featuredSubtitle")}</p>
            <h2 className="text-3xl font-semibold sm:text-4xl">{t("featured")}</h2>
          </div>
          <Link
            href="/products"
            className="hidden items-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 text-sm font-semibold shadow-sm transition hover:border-primary/30 hover:bg-secondary/60 sm:flex"
          >
            {t("viewAll")} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
          {featuredProducts.map((product) => {
            const r = reviewMap.get(product.id)
            return (
              <ProductCard
                key={product.id}
                product={product}
                avgRating={r?.avg}
                reviewCount={r?.count}
              />
            )
          })}
        </div>
        <div className="mt-8 text-center sm:hidden">
          <Link
            href="/products"
            className="inline-flex rounded-full bg-primary px-8 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
          >
            {t("viewAll")}
          </Link>
        </div>
      </section>

      {/* Shop by Category */}
      <section className="bg-muted py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-accent">Explore the atelier</p>
            <h2 className="text-3xl font-semibold sm:text-4xl">
              {t("shopByCategory")}
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {activeCategories.map((cat) => {
              const name = locale === "ja" ? cat.nameJa : cat.nameEn
              return (
                <Link key={cat.id} href={`/categories/${cat.slug}`} className="group block">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-secondary shadow-sm ring-1 ring-border/70">
                    <Image
                      src={normalizeImageUrl(cat.imageUrl)}
                      alt={name}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-4">
                      <h3 className="text-sm font-semibold text-white">
                        {name}
                      </h3>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1440px]">
          <div className="mb-10 max-w-3xl">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-accent">
              {t("aboutSubtitle")}
            </p>
            <h2 className="text-3xl font-semibold sm:text-4xl">{t("aboutTitle")}</h2>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Users, title: t("whoWeAre"), body: t("whoWeAreDesc") },
              { icon: Scissors, title: t("whatWeDo"), body: t("whatWeDoDesc") },
              { icon: Sparkles, title: t("history"), body: t("historyDesc") },
              { icon: Mail, title: t("founders"), body: t("foundersDesc") },
            ].map((item) => (
              <article key={item.title} className="rounded-lg border border-border bg-card p-6 shadow-sm">
                <item.icon className="mb-5 h-6 w-6 text-accent" />
                <h3 className="text-lg font-semibold">{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">{item.body}</p>
              </article>
            ))}
          </div>
          <div className="mt-10 flex flex-col gap-4 border-t border-border pt-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <p>
              <span className="font-semibold text-foreground">Email:</span>{" "}
              <a href="mailto:Info@naazindocraft.com" className="hover:text-foreground">
                Info@naazindocraft.com
              </a>
            </p>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
            >
              {t("shopNow")} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

export default HomePage
