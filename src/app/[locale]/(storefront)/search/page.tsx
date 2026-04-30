import { setRequestLocale, getTranslations } from "next-intl/server"
import { getDb } from "@/db"
import { products, reviews } from "@/db/schema"
import { eq, or, ilike, avg, count } from "drizzle-orm"
import { ProductCard } from "@/components/storefront/product-card"

type Props = {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ q?: string }>
}

const SearchPage = async ({ params, searchParams }: Props) => {
  const { locale } = await params
  setRequestLocale(locale)
  const { q = "" } = await searchParams
  const t = await getTranslations("Search")
  const db = getDb()

  let results: typeof products.$inferSelect[] = []

  if (q.trim()) {
    const pattern = `%${q.trim()}%`
    results = await db
      .select()
      .from(products)
      .where(
        or(
          ilike(products.nameEn, pattern),
          ilike(products.nameJa, pattern),
          ilike(products.descriptionEn, pattern),
          ilike(products.descriptionJa, pattern)
        )
      )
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
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-2 font-serif text-2xl font-bold sm:text-3xl">{t("title")}</h1>
      {q && (
        <p className="mb-6 text-muted-foreground">
          {t("results", { count: results.length, query: q })}
        </p>
      )}

      {results.length === 0 ? (
        <div className="flex h-64 flex-col items-center justify-center gap-2 text-center">
          <p className="text-lg font-medium">{t("noResults")}</p>
          <p className="text-sm text-muted-foreground">{t("tryDifferent")}</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {results.map((product) => {
            const r = reviewMap.get(product.id)
            return (
              <ProductCard key={product.id} product={product} avgRating={r?.avg} reviewCount={r?.count} />
            )
          })}
        </div>
      )}
    </div>
  )
}

export default SearchPage
