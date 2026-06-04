import { notFound } from "next/navigation"
import { setRequestLocale, getTranslations } from "next-intl/server"
import { getDb } from "@/db"
import { products, categories, reviews, users } from "@/db/schema"
import { eq, desc, avg, count, and } from "drizzle-orm"
import { ProductDetail } from "@/components/storefront/product-detail"
import { ProductCard } from "@/components/storefront/product-card"
import type { Metadata } from "next"

type Props = { params: Promise<{ locale: string; slug: string }> }

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { slug, locale } = await params
  const db = getDb()
  const [product] = await db.select().from(products).where(eq(products.slug, slug)).limit(1)
  if (!product) return {}
  const name = locale === "ja" ? product.nameJa : product.nameEn
  const desc = locale === "ja" ? product.descriptionJa : product.descriptionEn
  return {
    title: `${name} | Naaz Indocraft`,
    description: desc.substring(0, 160),
    openGraph: { images: product.images[0] ? [product.images[0]] : [] },
  }
}

const ProductPage = async ({ params }: Props) => {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const db = getDb()

  const [product] = await db.select().from(products).where(eq(products.slug, slug)).limit(1)
  if (!product) notFound()

  const [category] = await db.select().from(categories).where(eq(categories.id, product.categoryId)).limit(1)

  const productReviews = await db
    .select({
      id: reviews.id,
      rating: reviews.rating,
      comment: reviews.comment,
      createdAt: reviews.createdAt,
      userName: users.name,
    })
    .from(reviews)
    .leftJoin(users, eq(reviews.userId, users.id))
    .where(and(eq(reviews.productId, product.id), eq(reviews.isApproved, true)))
    .orderBy(desc(reviews.createdAt))

  const related = await db
    .select()
    .from(products)
    .where(
      and(
        eq(products.categoryId, product.categoryId),
        eq(products.isActive, true)
      )
    )
    .limit(5)

  const filteredRelated = related.filter((p) => p.id !== product.id).slice(0, 4)

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <ProductDetail
        product={product}
        category={category || null}
        reviews={productReviews}
      />

      {filteredRelated.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 font-serif text-xl font-bold sm:text-2xl">
            {locale === "ja" ? "おすすめの商品" : "You may also like"}
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {filteredRelated.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

export default ProductPage
