import { getDb } from "@/db"
import {
  users,
  categories,
  products,
  banners,
  reviews,
} from "@/db/schema"
import bcrypt from "bcryptjs"

const seed = async () => {
  const db = getDb()
  console.log("Seeding database...")

  console.log("Clearing existing data...")
  await db.delete(reviews)
  await db.delete(products)
  await db.delete(categories)
  await db.delete(banners)
  await db.delete(users)

  console.log("Creating users...")
  const adminPasswordHash = await bcrypt.hash("admin123", 10)
  const customerPasswordHash = await bcrypt.hash("customer123", 10)

  const [admin] = await db
    .insert(users)
    .values({
      name: "Admin User",
      email: "admin@ethnicwear.com",
      passwordHash: adminPasswordHash,
      role: "admin",
      languagePref: "en",
    })
    .returning()

  const [customer] = await db
    .insert(users)
    .values({
      name: "Test Customer",
      email: "customer@example.com",
      passwordHash: customerPasswordHash,
      role: "customer",
      languagePref: "en",
    })
    .returning()

  console.log("Creating categories...")
  const insertedCategories = await db
    .insert(categories)
    .values([
      {
        slug: "sarees",
        nameEn: "Sarees",
        nameJa: "サリー",
        descriptionEn: "Elegant traditional sarees in silk, cotton, and chiffon",
        descriptionJa: "シルク、コットン、シフォンの優雅な伝統サリー",
        imageUrl:
          "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&q=80",
        sortOrder: 1,
      },
      {
        slug: "lehengas",
        nameEn: "Lehengas",
        nameJa: "レヘンガ",
        descriptionEn: "Stunning lehenga cholis for weddings and festivals",
        descriptionJa: "結婚式やお祭りのための見事なレヘンガチョリ",
        imageUrl:
          "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=800&q=80",
        sortOrder: 2,
      },
      {
        slug: "kurtas",
        nameEn: "Kurtas & Suits",
        nameJa: "クルタとスーツ",
        descriptionEn: "Comfortable and stylish kurtas for everyday wear",
        descriptionJa: "毎日着るための快適でスタイリッシュなクルタ",
        imageUrl:
          "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&q=80",
        sortOrder: 3,
      },
      {
        slug: "mens-ethnic",
        nameEn: "Men's Ethnic",
        nameJa: "メンズエスニック",
        descriptionEn: "Sherwanis, kurta pyjamas, and Nehru jackets",
        descriptionJa: "シェルワニ、クルタパジャマ、ネルージャケット",
        imageUrl:
          "https://images.unsplash.com/photo-1622445275576-721325763afe?w=800&q=80",
        sortOrder: 4,
      },
      {
        slug: "kimonos",
        nameEn: "Kimonos",
        nameJa: "着物",
        descriptionEn: "Traditional Japanese kimonos and yukata",
        descriptionJa: "伝統的な日本の着物と浴衣",
        imageUrl:
          "https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=800&q=80",
        sortOrder: 5,
      },
      {
        slug: "accessories",
        nameEn: "Accessories",
        nameJa: "アクセサリー",
        descriptionEn: "Dupattas, jewelry, and traditional accessories",
        descriptionJa: "ドゥパッタ、ジュエリー、伝統的なアクセサリー",
        imageUrl:
          "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800&q=80",
        sortOrder: 6,
      },
    ])
    .returning()

  const catBySlug = Object.fromEntries(
    insertedCategories.map((c) => [c.slug, c])
  )

  console.log("Creating products...")
  const productData = [
    {
      slug: "royal-banarasi-silk-saree",
      nameEn: "Royal Banarasi Silk Saree",
      nameJa: "ロイヤルバナラシシルクサリー",
      descriptionEn:
        "Handwoven pure Banarasi silk saree with intricate gold zari work. Perfect for weddings and special occasions. Comes with matching unstitched blouse piece.",
      descriptionJa:
        "繊細な金のザリ細工が施された手織りの純粋なバナラシシルクサリー。結婚式や特別な機会に最適です。ステッチのない揃いのブラウス生地が付属しています。",
      price: "12999.00",
      compareAtPrice: "18999.00",
      categoryId: catBySlug.sarees.id,
      images: [
        "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&q=80",
        "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=800&q=80",
      ],
      sizes: ["Free Size"],
      colors: ["Red", "Maroon", "Royal Blue", "Emerald"],
      fabricEn: "Pure Banarasi Silk",
      fabricJa: "純粋なバナラシシルク",
      stock: 25,
      isFeatured: true,
    },
    {
      slug: "kanjivaram-bridal-saree",
      nameEn: "Kanjivaram Bridal Saree",
      nameJa: "カンジーヴァラムブライダルサリー",
      descriptionEn:
        "Authentic South Indian Kanjivaram silk saree with traditional temple border. A timeless heirloom piece for the bride.",
      descriptionJa:
        "伝統的な寺院の縁取りが施された本格的な南インドのカンジーヴァラムシルクサリー。花嫁のための時代を超越した家宝です。",
      price: "24999.00",
      compareAtPrice: "32999.00",
      categoryId: catBySlug.sarees.id,
      images: [
        "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=800&q=80",
        "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&q=80",
      ],
      sizes: ["Free Size"],
      colors: ["Red", "Gold", "Magenta"],
      fabricEn: "Pure Kanjivaram Silk",
      fabricJa: "純粋なカンジーヴァラムシルク",
      stock: 12,
      isFeatured: true,
    },
    {
      slug: "designer-wedding-lehenga",
      nameEn: "Designer Wedding Lehenga",
      nameJa: "デザイナーウェディングレヘンガ",
      descriptionEn:
        "Heavily embroidered designer lehenga with sequins and pearl work. Includes choli, dupatta, and inner skirt.",
      descriptionJa:
        "スパンコールとパール細工が施された豪華な刺繍のデザイナーレヘンガ。チョリ、ドゥパッタ、インナースカートが含まれています。",
      price: "35999.00",
      compareAtPrice: "49999.00",
      categoryId: catBySlug.lehengas.id,
      images: [
        "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=800&q=80",
        "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&q=80",
      ],
      sizes: ["XS", "S", "M", "L", "XL"],
      colors: ["Pink", "Red", "Maroon", "Pastel Blue"],
      fabricEn: "Velvet & Net",
      fabricJa: "ベルベットとネット",
      stock: 8,
      isFeatured: true,
    },
    {
      slug: "festive-georgette-lehenga",
      nameEn: "Festive Georgette Lehenga",
      nameJa: "フェスティブジョーゼットレヘンガ",
      descriptionEn:
        "Light and breezy georgette lehenga ideal for festive occasions and sangeet ceremonies.",
      descriptionJa:
        "祝祭の機会やサンギートの儀式に最適な軽くて爽やかなジョーゼットレヘンガ。",
      price: "8999.00",
      compareAtPrice: "12999.00",
      categoryId: catBySlug.lehengas.id,
      images: [
        "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&q=80",
      ],
      sizes: ["XS", "S", "M", "L", "XL"],
      colors: ["Mint Green", "Peach", "Lavender"],
      fabricEn: "Georgette",
      fabricJa: "ジョーゼット",
      stock: 30,
      isFeatured: false,
    },
    {
      slug: "anarkali-cotton-kurta",
      nameEn: "Anarkali Cotton Kurta",
      nameJa: "アナルカリコットンクルタ",
      descriptionEn:
        "Floor-length Anarkali kurta in pure cotton with hand block prints. Perfect for daily wear and casual outings.",
      descriptionJa:
        "ハンドブロックプリントが施された純粋なコットンのフロアレングスアナルカリクルタ。毎日の着用やカジュアルなお出かけに最適です。",
      price: "1899.00",
      compareAtPrice: "2799.00",
      categoryId: catBySlug.kurtas.id,
      images: [
        "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&q=80",
      ],
      sizes: ["XS", "S", "M", "L", "XL", "XXL"],
      colors: ["Indigo", "Mustard", "White", "Black"],
      fabricEn: "Pure Cotton",
      fabricJa: "純粋なコットン",
      stock: 100,
      isFeatured: true,
    },
    {
      slug: "embroidered-straight-kurta-set",
      nameEn: "Embroidered Straight Kurta Set",
      nameJa: "刺繍ストレートクルタセット",
      descriptionEn:
        "Three-piece kurta set with embroidered straight kurta, palazzo pants, and chiffon dupatta.",
      descriptionJa:
        "刺繍入りストレートクルタ、パラッツォパンツ、シフォンドゥパッタの3点セット。",
      price: "3499.00",
      compareAtPrice: "4999.00",
      categoryId: catBySlug.kurtas.id,
      images: [
        "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&q=80",
      ],
      sizes: ["XS", "S", "M", "L", "XL"],
      colors: ["Pink", "Yellow", "Sky Blue", "Green"],
      fabricEn: "Cotton Silk",
      fabricJa: "コットンシルク",
      stock: 50,
      isFeatured: false,
    },
    {
      slug: "royal-sherwani-set",
      nameEn: "Royal Sherwani Set",
      nameJa: "ロイヤルシェルワニセット",
      descriptionEn:
        "Premium silk sherwani with intricate embroidery. Comes with churidar and dupatta. Perfect for grooms.",
      descriptionJa:
        "繊細な刺繍が施されたプレミアムシルクシェルワニ。チュリダルとドゥパッタが付属。新郎に最適です。",
      price: "18999.00",
      compareAtPrice: "26999.00",
      categoryId: catBySlug["mens-ethnic"].id,
      images: [
        "https://images.unsplash.com/photo-1622445275576-721325763afe?w=800&q=80",
      ],
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: ["Cream", "Gold", "Maroon", "Navy"],
      fabricEn: "Raw Silk",
      fabricJa: "生糸",
      stock: 15,
      isFeatured: true,
    },
    {
      slug: "linen-kurta-pyjama",
      nameEn: "Linen Kurta Pyjama",
      nameJa: "リネンクルタパジャマ",
      descriptionEn:
        "Comfortable linen kurta pyjama set in earthy tones. Ideal for festive and casual occasions.",
      descriptionJa:
        "アースカラーの快適なリネンクルタパジャマセット。お祭りやカジュアルな機会に最適です。",
      price: "2499.00",
      compareAtPrice: "3499.00",
      categoryId: catBySlug["mens-ethnic"].id,
      images: [
        "https://images.unsplash.com/photo-1622445275576-721325763afe?w=800&q=80",
      ],
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: ["Beige", "Olive", "White", "Grey"],
      fabricEn: "Pure Linen",
      fabricJa: "純粋なリネン",
      stock: 70,
      isFeatured: false,
    },
    {
      slug: "traditional-silk-kimono",
      nameEn: "Traditional Silk Kimono",
      nameJa: "伝統的なシルク着物",
      descriptionEn:
        "Authentic Japanese silk kimono with traditional crane motif. Includes obi belt.",
      descriptionJa:
        "伝統的な鶴のモチーフが施された本格的な日本のシルク着物。帯付き。",
      price: "29999.00",
      compareAtPrice: "39999.00",
      categoryId: catBySlug.kimonos.id,
      images: [
        "https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=800&q=80",
      ],
      sizes: ["S", "M", "L"],
      colors: ["Indigo", "Crimson", "Black"],
      fabricEn: "Pure Silk",
      fabricJa: "純粋なシルク",
      stock: 10,
      isFeatured: true,
    },
    {
      slug: "summer-yukata",
      nameEn: "Summer Yukata",
      nameJa: "夏の浴衣",
      descriptionEn:
        "Lightweight cotton yukata perfect for summer festivals. Comes with obi belt.",
      descriptionJa: "夏祭りに最適な軽量コットン浴衣。帯付き。",
      price: "5999.00",
      compareAtPrice: "8999.00",
      categoryId: catBySlug.kimonos.id,
      images: [
        "https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=800&q=80",
      ],
      sizes: ["S", "M", "L", "XL"],
      colors: ["Sky Blue", "Pink Sakura", "Indigo Wave"],
      fabricEn: "Cotton",
      fabricJa: "コットン",
      stock: 40,
      isFeatured: false,
    },
    {
      slug: "embellished-dupatta",
      nameEn: "Embellished Designer Dupatta",
      nameJa: "装飾デザイナードゥパッタ",
      descriptionEn:
        "Heavily embellished dupatta with sequin and stone work. Perfect to elevate any outfit.",
      descriptionJa:
        "スパンコールと石細工が施された豪華な装飾のドゥパッタ。あらゆる衣装を引き立てるのに最適です。",
      price: "1499.00",
      compareAtPrice: "2299.00",
      categoryId: catBySlug.accessories.id,
      images: [
        "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800&q=80",
      ],
      sizes: ["Free Size"],
      colors: ["Gold", "Silver", "Rose Gold", "Multi"],
      fabricEn: "Net with Embellishments",
      fabricJa: "装飾付きネット",
      stock: 60,
      isFeatured: false,
    },
    {
      slug: "kundan-jewelry-set",
      nameEn: "Kundan Bridal Jewelry Set",
      nameJa: "クンダンブライダルジュエリーセット",
      descriptionEn:
        "Traditional Kundan jewelry set including necklace, earrings, maang tikka, and bangles.",
      descriptionJa:
        "ネックレス、イヤリング、マンティッカ、バングルを含む伝統的なクンダンジュエリーセット。",
      price: "7999.00",
      compareAtPrice: "11999.00",
      categoryId: catBySlug.accessories.id,
      images: [
        "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800&q=80",
      ],
      sizes: ["One Size"],
      colors: ["Gold", "Rose Gold"],
      fabricEn: "Brass with Kundan stones",
      fabricJa: "クンダンストーン付き真鍮",
      stock: 20,
      isFeatured: true,
    },
  ]

  const insertedProducts = await db.insert(products).values(productData).returning()
  const prodBySlug = Object.fromEntries(insertedProducts.map((p) => [p.slug, p]))

  console.log("Creating banners...")
  await db.insert(banners).values([
    {
      pagePath: "*",
      titleEn: "Bridal Collection 2026",
      titleJa: "ブライダルコレクション2026",
      subtitleEn: "Discover our exquisite handcrafted bridal wear",
      subtitleJa: "繊細な手作りのブライダルウェアをご覧ください",
      imageUrl:
        "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=1920&q=85",
      linkUrl: "/categories/lehengas",
      ctaEn: "Shop Now",
      ctaJa: "今すぐ購入",
      sortOrder: 1,
    },
    {
      pagePath: "*",
      titleEn: "Sarees that Speak Tradition",
      titleJa: "伝統を語るサリー",
      subtitleEn: "Handwoven silk sarees from across India",
      subtitleJa: "インド各地の手織りシルクサリー",
      imageUrl:
        "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=1920&q=85",
      linkUrl: "/categories/sarees",
      ctaEn: "Explore Sarees",
      ctaJa: "サリーを探す",
      sortOrder: 2,
    },
    {
      pagePath: "*",
      titleEn: "Kimono & Yukata Collection",
      titleJa: "着物・浴衣コレクション",
      subtitleEn: "Authentic Japanese traditional wear",
      subtitleJa: "本格的な日本の伝統衣装",
      imageUrl:
        "https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=1920&q=85",
      linkUrl: "/categories/kimonos",
      ctaEn: "View Collection",
      ctaJa: "コレクションを見る",
      sortOrder: 3,
    },
  ])

  console.log("Creating sample reviews...")
  await db.insert(reviews).values([
    {
      productId: prodBySlug["royal-banarasi-silk-saree"].id,
      userId: customer.id,
      rating: 5,
      comment: "Absolutely stunning saree! The quality of silk is exceptional and the zari work is intricate. Worth every rupee.",
    },
    {
      productId: prodBySlug["royal-banarasi-silk-saree"].id,
      userId: admin.id,
      rating: 5,
      comment: "Beautiful craftsmanship. Got many compliments at the wedding.",
    },
    {
      productId: prodBySlug["designer-wedding-lehenga"].id,
      userId: customer.id,
      rating: 4,
      comment: "Gorgeous lehenga, fits perfectly. Slightly heavier than expected but worth it.",
    },
    {
      productId: prodBySlug["anarkali-cotton-kurta"].id,
      userId: customer.id,
      rating: 5,
      comment: "Comfortable and the print is so beautiful. Bought two more!",
    },
    {
      productId: prodBySlug["traditional-silk-kimono"].id,
      userId: customer.id,
      rating: 5,
      comment: "Authentic and beautifully made. The crane motif is exquisite.",
    },
  ])

  console.log("Seed completed successfully!")
  console.log("\nLogin credentials:")
  console.log("   Admin: admin@ethnicwear.com / admin123")
  console.log("   Customer: customer@example.com / customer123")
}

seed()
  .catch((err) => {
    console.error("Seed failed:", err)
    process.exit(1)
  })
  .then(() => process.exit(0))
