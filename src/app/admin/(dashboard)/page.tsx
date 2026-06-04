import { getDb } from "@/db"
import { products, users, reviews, categories } from "@/db/schema"
import { eq, count, desc } from "drizzle-orm"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Package,
  Users,
  Star,
  Layers,
  TrendingUp,
  LayoutTemplate,
  Heart,
  Sparkles,
} from "lucide-react"

const AdminDashboard = async () => {
  const db = getDb()

  const [{ totalProducts }] = await db
    .select({ totalProducts: count(products.id) })
    .from(products)
  const [{ activeProducts }] = await db
    .select({ activeProducts: count(products.id) })
    .from(products)
    .where(eq(products.isActive, true))
  const [{ featuredProducts }] = await db
    .select({ featuredProducts: count(products.id) })
    .from(products)
    .where(eq(products.isFeatured, true))
  const [{ totalCategories }] = await db
    .select({ totalCategories: count(categories.id) })
    .from(categories)
  const [{ totalCustomers }] = await db
    .select({ totalCustomers: count(users.id) })
    .from(users)
    .where(eq(users.role, "customer"))
  const [{ totalReviews }] = await db
    .select({ totalReviews: count(reviews.id) })
    .from(reviews)
  const [{ pendingReviews }] = await db
    .select({ pendingReviews: count(reviews.id) })
    .from(reviews)
    .where(eq(reviews.isApproved, false))

  const recentProducts = await db.query.products.findMany({
    orderBy: [desc(products.createdAt)],
    limit: 8,
    with: { category: true },
  })

  const recentReviews = await db.query.reviews.findMany({
    orderBy: [desc(reviews.createdAt)],
    limit: 5,
    with: { user: true, product: true },
  })

  const stats = [
    {
      title: "Total Products",
      value: totalProducts.toString(),
      subtitle: `${activeProducts} active`,
      icon: LayoutTemplate,
      color: "text-blue-600",
      bg: "bg-blue-500/10",
      border: "border-blue-500/20",
    },
    {
      title: "Categories",
      value: totalCategories.toString(),
      subtitle: "All categories",
      icon: Layers,
      color: "text-violet-600",
      bg: "bg-violet-500/10",
      border: "border-violet-500/20",
    },
    {
      title: "Featured",
      value: featuredProducts.toString(),
      subtitle: "Highlighted products",
      icon: Sparkles,
      color: "text-amber-600",
      bg: "bg-amber-500/10",
      border: "border-amber-500/20",
    },
    {
      title: "Customers",
      value: totalCustomers.toString(),
      subtitle: "Registered users",
      icon: Users,
      color: "text-emerald-600",
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/20",
    },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Overview of your ethnic wear catalog</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title} className={`border ${stat.border} transition-shadow hover:shadow-md`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className={`rounded-xl ${stat.bg} p-3`}>
                  <stat.icon className={`h-5 w-5 ${stat.color}`} />
                </div>
              </div>
              <div className="mt-4">
                <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                <p className="mt-1 text-2xl font-bold tracking-tight">{stat.value}</p>
                <p className="text-xs text-muted-foreground mt-1">{stat.subtitle}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Stats Bar */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="bg-blue-50/50 border-blue-200/50 dark:bg-blue-950/20 dark:border-blue-800/30">
          <CardContent className="flex items-center gap-4 p-4">
            <div className="rounded-full bg-blue-100 p-2 dark:bg-blue-900/50">
              <Star className="h-4 w-4 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-blue-800 dark:text-blue-200">Total Reviews</p>
              <p className="text-xl font-bold text-blue-900 dark:text-blue-100">{totalReviews}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-amber-50/50 border-amber-200/50 dark:bg-amber-950/20 dark:border-amber-800/30">
          <CardContent className="flex items-center gap-4 p-4">
            <div className="rounded-full bg-amber-100 p-2 dark:bg-amber-900/50">
              <Heart className="h-4 w-4 text-amber-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-amber-800 dark:text-amber-200">Pending Reviews</p>
              <p className="text-xl font-bold text-amber-900 dark:text-amber-100">{pendingReviews}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-emerald-50/50 border-emerald-200/50 dark:bg-emerald-950/20 dark:border-emerald-800/30">
          <CardContent className="flex items-center gap-4 p-4">
            <div className="rounded-full bg-emerald-100 p-2 dark:bg-emerald-900/50">
              <TrendingUp className="h-4 w-4 text-emerald-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-emerald-800 dark:text-emerald-200">Active Products</p>
              <p className="text-xl font-bold text-emerald-900 dark:text-emerald-100">{activeProducts}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        {/* Recent Products */}
        <Card className="xl:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <div>
              <CardTitle className="text-lg">Recent Products</CardTitle>
              <CardDescription>Latest products added to your catalog</CardDescription>
            </div>
            <Badge variant="secondary" className="font-mono text-xs">
              {totalProducts} total
            </Badge>
          </CardHeader>
          <CardContent>
            {recentProducts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <LayoutTemplate className="h-10 w-10 text-muted-foreground/50 mb-3" />
                <p className="text-sm text-muted-foreground">No products yet</p>
              </div>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2">
                {recentProducts.map((template) => (
                  <div
                    key={template.id}
                    className="flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-muted overflow-hidden">
                      {template.images[0] ? (
                        <img
                          src={template.images[0]}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Package className="h-4 w-4 text-muted-foreground" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{template.nameEn}</p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <p className="text-xs text-muted-foreground truncate">{template.category?.nameEn}</p>
                        <Badge
                          variant={template.isActive ? "success" : "secondary"}
                          className="text-[10px] px-1.5 py-0"
                        >
                          {template.isActive ? "Active" : "Draft"}
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Reviews */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Recent Reviews</CardTitle>
            <CardDescription>Latest customer feedback</CardDescription>
          </CardHeader>
          <CardContent>
            {recentReviews.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Star className="h-10 w-10 text-muted-foreground/50 mb-3" />
                <p className="text-sm text-muted-foreground">No reviews yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentReviews.map((review) => (
                  <div key={review.id} className="rounded-lg border p-3 transition-colors hover:bg-muted/50">
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-3 w-3 ${
                              i < review.rating ? "fill-amber-400 text-amber-400" : "fill-muted text-muted"
                            }`}
                          />
                        ))}
                      </div>
                      <Badge
                        variant={review.isApproved ? "success" : "warning"}
                        className="text-[10px] px-1.5 py-0"
                      >
                        {review.isApproved ? "Approved" : "Pending"}
                      </Badge>
                    </div>
                    <p className="text-xs font-medium truncate">{review.product?.nameEn}</p>
                    <p className="text-xs text-muted-foreground">
                      by {review.user?.name || "Anonymous"}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default AdminDashboard
