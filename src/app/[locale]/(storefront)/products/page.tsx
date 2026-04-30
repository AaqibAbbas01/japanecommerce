import { getTranslations, setRequestLocale } from "next-intl/server"
import { getDb } from "@/db"
import { products, categories, reviews } from "@/db/schema"
import { eq, desc, asc, ilike, and, inArray, avg, count, or } from "drizzle-orm"
import { ProductCard } from "@/components/storefront/product-card"
import { ProductFilters } from "@/components/storefront/product-filters"
import type { Locale } from "@/i18n/config"

type Props = {
  params: Promise<{ locale: string }>
  searchParams: Promise<{
    category?: string
    sort?: string
    minPrice?: string
    maxPrice?: string
  }>
}

const ProductsPage = async ({ params, searchParams }: Props) => {
  const { locale } = await params
  setRequestLocale(locale)
  const sp = await searchParams
  const t = await getTranslations("Home")
  const db = getDb()

  const allCategories = await db
    .select()
    .from(categories)
    .where(eq(categories.isActive, true))
    .orderBy(categories.sortOrder)

  const conditions = [eq(products.isActive, true)]

  if (sp.category) {
    const cat = allCategories.find((c) => c.slug === sp.category)
    if (cat) conditions.push(eq(products.categoryId, cat.id))
  }

  let orderBy: any = desc(products.createdAt)
  if (sp.sort === "price-asc") orderBy = asc(products.price)
  else if (sp.sort === "price-desc") orderBy = desc(products.price)

  const allProducts = await db
    .select()
    .from(products)
    .where(and(...conditions))
    .orderBy(orderBy)

  let filtered = allProducts
  if (sp.minPrice) {
    filtered = filtered.filter((p) => parseFloat(p.price) >= parseFloat(sp.minPrice!))
  }
  if (sp.maxPrice) {
    filtered = filtered.filter((p) => parseFloat(p.price) <= parseFloat(sp.maxPrice!))
  }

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

  return (
    <div className="bg-background">
      <section className="border-b border-border bg-white">
        <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[oklch(0.61_0.16_42)]">The complete edit</p>
          <h1 className="text-4xl font-semibold sm:text-5xl">{t("viewAll")}</h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground">
            Explore refined ethnicwear, festive staples, and statement pieces selected for fabric quality, fit, and occasion-ready detail.
          </p>
        </div>
      </section>
      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-8 lg:flex-row">
        <aside className="w-full shrink-0 lg:w-56">
          <ProductFilters categories={allCategories} />
        </aside>
        <div className="flex-1">
          {filtered.length === 0 ? (
            <div className="flex h-64 items-center justify-center rounded-lg border border-border bg-white text-sm font-medium text-muted-foreground">
              No products found
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filtered.map((product) => {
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
          )}
        </div>
      </div>
      </div>
    </div>
  )
}

export default ProductsPage
