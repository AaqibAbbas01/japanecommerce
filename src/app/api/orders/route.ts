import { NextResponse } from "next/server"
import { z } from "zod"
import { getSession } from "@/lib/auth"
import { getDb } from "@/db"
import { orders, orderItems, products } from "@/db/schema"
import { eq, desc } from "drizzle-orm"

const addressSchema = z.object({
  name: z.string().min(1),
  line1: z.string().min(1),
  line2: z.string().optional(),
  city: z.string().min(1),
  state: z.string().min(1),
  postalCode: z.string().min(1),
  country: z.string().min(1),
  phone: z.string().min(1),
})

const itemSchema = z.object({
  productId: z.number(),
  quantity: z.number().min(1),
  size: z.string().optional(),
  color: z.string().optional(),
})

const createOrderSchema = z.object({
  shippingAddress: addressSchema,
  items: z.array(itemSchema).min(1),
})

export const POST = async (req: Request) => {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 })
    }

    const body = await req.json()
    const parsed = createOrderSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 })
    }

    const db = getDb()
    const { shippingAddress, items: cartItems } = parsed.data

    const productIds = cartItems.map((i) => i.productId)
    const dbProducts = await db
      .select()
      .from(products)
      .where(eq(products.isActive, true))

    const productMap = new Map(dbProducts.map((p) => [p.id, p]))

    let subtotal = 0
    const validItems = cartItems.map((ci) => {
      const product = productMap.get(ci.productId)
      if (!product) throw new Error(`Product ${ci.productId} not found`)
      if (product.stock < ci.quantity) throw new Error(`Insufficient stock for ${product.nameEn}`)
      const price = parseFloat(product.price)
      subtotal += price * ci.quantity
      return {
        productId: ci.productId,
        productNameEn: product.nameEn,
        productNameJa: product.nameJa,
        productImage: product.images[0] || null,
        quantity: ci.quantity,
        price: product.price,
        size: ci.size || null,
        color: ci.color || null,
      }
    })

    const total = subtotal

    const [order] = await db
      .insert(orders)
      .values({
        userId: session.userId,
        status: "pending",
        subtotal: subtotal.toFixed(2),
        shipping: "0.00",
        total: total.toFixed(2),
        shippingAddress,
        paymentStatus: "pending",
      })
      .returning()

    await db.insert(orderItems).values(
      validItems.map((item) => ({ ...item, orderId: order.id }))
    )

    return NextResponse.json({ order: { id: order.id, status: order.status, total: order.total } })
  } catch (err) {
    console.error("create order error", err)
    const message = err instanceof Error ? err.message : "INTERNAL"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export const GET = async () => {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 })
    }
    const db = getDb()
    const userOrders = await db.query.orders.findMany({
      where: eq(orders.userId, session.userId),
      with: { items: true },
      orderBy: [desc(orders.createdAt)],
    })
    return NextResponse.json({ orders: userOrders })
  } catch (err) {
    console.error("get orders error", err)
    return NextResponse.json({ error: "INTERNAL" }, { status: 500 })
  }
}
