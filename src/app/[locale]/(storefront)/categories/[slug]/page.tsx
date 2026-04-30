import { notFound } from "next/navigation"
import { setRequestLocale, getTranslations } from "next-intl/server"
import { getDb } from "@/db"
import { products, categories, reviews } from "@/db/schema"
import { eq, desc, and, avg, count } from "drizzle-orm"
import { ProductCard } from "@/components/storefront/product-card"

type Props = { params: Promise<{ locale: string; slug: string }> }

const CategoryPage = async ({ params }: Props) => {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const db = getDb()

  const [category] = await db.select().from(categories).where(eq(categories.slug, slug)).limit(1)
  if (!category) notFound()

  const categoryProducts = await db
    .select()
    .from(products)
    .where(and(eq(products.categoryId, category.id), eq(products.isActive, true)))
    .orderBy(desc(products.createdAt))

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

  const name = locale === "ja" ? category.nameJa : category.nameEn
  const description = locale === "ja" ? category.descriptionJa : category.descriptionEn

  return (
    <div className="bg-background">
      <section className="border-b border-border bg-white">
        <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[oklch(0.61_0.16_42)]">Category edit</p>
        <h1 className="text-4xl font-semibold sm:text-5xl">{name}</h1>
        {description && (
          <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground">{description}</p>
        )}
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {categoryProducts.length} styles
          </p>
        </div>

        {categoryProducts.length === 0 ? (
          <div className="flex h-64 items-center justify-center rounded-lg border border-border bg-white text-muted-foreground">
            No products in this category yet.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
            {categoryProducts.map((product) => {
              const r = reviewMap.get(product.id)
              return (
                <ProductCard key={product.id} product={product} avgRating={r?.avg} reviewCount={r?.count} />
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default CategoryPage
