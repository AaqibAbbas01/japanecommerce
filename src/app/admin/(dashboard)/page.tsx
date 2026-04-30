import { getDb } from "@/db"
import { orders, products, users, reviews, categories } from "@/db/schema"
import { eq, count, sum, desc, sql, gte, and } from "drizzle-orm"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  DollarSign,
  Package,
  ShoppingCart,
  Users,
  TrendingUp,
  Star,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  Truck,
  XCircle,
} from "lucide-react"

const AdminDashboard = async () => {
  const db = getDb()

  const [{ totalRevenue }] = await db
    .select({ totalRevenue: sum(orders.total) })
    .from(orders)
  const [{ totalOrders }] = await db
    .select({ totalOrders: count(orders.id) })
    .from(orders)
  const [{ totalProducts }] = await db
    .select({ totalProducts: count(products.id) })
    .from(products)
  const [{ totalCustomers }] = await db
    .select({ totalCustomers: count(users.id) })
    .from(users)
    .where(eq(users.role, "customer"))

  const [{ pendingOrders }] = await db
    .select({ pendingOrders: count(orders.id) })
    .from(orders)
    .where(eq(orders.status, "pending"))
  const [{ pendingReviews }] = await db
    .select({ pendingReviews: count(reviews.id) })
    .from(reviews)
    .where(eq(reviews.isApproved, false))
  const [{ activeProducts }] = await db
    .select({ activeProducts: count(products.id) })
    .from(products)
    .where(eq(products.isActive, true))

  const recentOrders = await db.query.orders.findMany({
    with: { user: true, items: true },
    orderBy: [desc(orders.createdAt)],
    limit: 8,
  })

  const topProducts = await db.query.products.findMany({
    orderBy: [desc(products.createdAt)],
    limit: 5,
    with: { category: true },
  })

  const stats = [
    {
      title: "Total Revenue",
      value: `$${parseFloat(totalRevenue || "0").toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
      icon: DollarSign,
      color: "text-emerald-600",
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/20",
    },
    {
      title: "Total Orders",
      value: totalOrders.toString(),
      icon: ShoppingCart,
      color: "text-blue-600",
      bg: "bg-blue-500/10",
      border: "border-blue-500/20",
    },
    {
      title: "Products",
      value: `${activeProducts} / ${totalProducts}`,
      icon: Package,
      color: "text-violet-600",
      bg: "bg-violet-500/10",
      border: "border-violet-500/20",
    },
    {
      title: "Customers",
      value: totalCustomers.toString(),
      icon: Users,
      color: "text-amber-600",
      bg: "bg-amber-500/10",
      border: "border-amber-500/20",
    },
  ]

  const statusConfig: Record<string, { icon: typeof Clock; color: string; variant: "default" | "secondary" | "success" | "warning" | "destructive" }> = {
    pending: { icon: Clock, color: "text-amber-500", variant: "warning" },
    confirmed: { icon: CheckCircle2, color: "text-blue-500", variant: "default" },
    shipped: { icon: Truck, color: "text-violet-500", variant: "secondary" },
    delivered: { icon: CheckCircle2, color: "text-emerald-500", variant: "success" },
    cancelled: { icon: XCircle, color: "text-red-500", variant: "destructive" },
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Overview of your store performance</p>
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
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Stats Bar */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="bg-amber-50/50 border-amber-200/50 dark:bg-amber-950/20 dark:border-amber-800/30">
          <CardContent className="flex items-center gap-4 p-4">
            <div className="rounded-full bg-amber-100 p-2 dark:bg-amber-900/50">
              <Clock className="h-4 w-4 text-amber-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-amber-800 dark:text-amber-200">Pending Orders</p>
              <p className="text-xl font-bold text-amber-900 dark:text-amber-100">{pendingOrders}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-blue-50/50 border-blue-200/50 dark:bg-blue-950/20 dark:border-blue-800/30">
          <CardContent className="flex items-center gap-4 p-4">
            <div className="rounded-full bg-blue-100 p-2 dark:bg-blue-900/50">
              <Star className="h-4 w-4 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-blue-800 dark:text-blue-200">Pending Reviews</p>
              <p className="text-xl font-bold text-blue-900 dark:text-blue-100">{pendingReviews}</p>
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
        {/* Recent Orders */}
        <Card className="xl:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <div>
              <CardTitle className="text-lg">Recent Orders</CardTitle>
              <CardDescription>Latest customer orders</CardDescription>
            </div>
            <Badge variant="secondary" className="font-mono text-xs">
              {totalOrders} total
            </Badge>
          </CardHeader>
          <CardContent>
            {recentOrders.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <ShoppingCart className="h-10 w-10 text-muted-foreground/50 mb-3" />
                <p className="text-sm text-muted-foreground">No orders yet</p>
              </div>
            ) : (
              <div className="space-y-2">
                {recentOrders.map((order) => {
                  const cfg = statusConfig[order.status] || statusConfig.pending
                  const StatusIcon = cfg.icon
                  return (
                    <div
                      key={order.id}
                      className="flex items-center gap-4 rounded-lg border p-3 transition-colors hover:bg-muted/50"
                    >
                      <div className={`rounded-full p-1.5 ${cfg.color}`}>
                        <StatusIcon className="h-3.5 w-3.5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-semibold">#{order.id}</span>
                          <Badge variant={cfg.variant} className="text-[10px] px-1.5 py-0">
                            {order.status}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground truncate">
                          {order.user?.name || "Guest"} · {order.items?.length || 0} items
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold">${parseFloat(order.total).toLocaleString()}</p>
                        <p className="text-[10px] text-muted-foreground">
                          {new Date(order.createdAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                          })}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Products */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Latest Products</CardTitle>
            <CardDescription>Recently added items</CardDescription>
          </CardHeader>
          <CardContent>
            {topProducts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Package className="h-10 w-10 text-muted-foreground/50 mb-3" />
                <p className="text-sm text-muted-foreground">No products yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {topProducts.map((product) => (
                  <div key={product.id} className="flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted overflow-hidden">
                      {product.images[0] ? (
                        <img
                          src={product.images[0]}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Package className="h-4 w-4 text-muted-foreground" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{product.nameEn}</p>
                      <p className="text-xs text-muted-foreground">{product.category?.nameEn}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">${parseFloat(product.price).toLocaleString()}</p>
                      <Badge
                        variant={product.isActive ? "success" : "secondary"}
                        className="text-[10px] px-1.5 py-0"
                      >
                        {product.isActive ? "Active" : "Draft"}
                      </Badge>
                    </div>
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
