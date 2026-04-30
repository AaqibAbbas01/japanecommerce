"use client"

import { useEffect, useState, use } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ImageUpload } from "@/components/admin/image-upload"
import { TranslateButton } from "@/components/admin/translate-button"
import { toast } from "@/hooks/use-toast"
import { ArrowLeft } from "lucide-react"
import type { Category, Product } from "@/db/schema"

const EditProductPage = ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = use(params)
  const router = useRouter()
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    nameEn: "",
    nameJa: "",
    descriptionEn: "",
    descriptionJa: "",
    price: "",
    compareAtPrice: "",
    categoryId: "",
    images: [] as string[],
    sizes: "",
    colors: "",
    fabricEn: "",
    fabricJa: "",
    stock: "0",
    isFeatured: false,
    isActive: true,
  })

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/categories").then((r) => r.json()),
      fetch("/api/admin/products").then((r) => r.json()),
    ]).then(([catData, prodData]) => {
      setCategories(catData.categories || [])
      const product = (prodData.products || []).find((p: Product) => p.id === parseInt(id))
      if (product) {
        setForm({
          nameEn: product.nameEn,
          nameJa: product.nameJa,
          descriptionEn: product.descriptionEn,
          descriptionJa: product.descriptionJa,
          price: product.price,
          compareAtPrice: product.compareAtPrice || "",
          categoryId: String(product.categoryId),
          images: product.images || [],
          sizes: (product.sizes || []).join(", "),
          colors: (product.colors || []).join(", "),
          fabricEn: product.fabricEn || "",
          fabricJa: product.fabricJa || "",
          stock: String(product.stock),
          isFeatured: product.isFeatured,
          isActive: product.isActive,
        })
      }
    })
  }, [id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          categoryId: parseInt(form.categoryId),
          stock: parseInt(form.stock),
          sizes: form.sizes.split(",").map((s) => s.trim()).filter(Boolean),
          colors: form.colors.split(",").map((s) => s.trim()).filter(Boolean),
          compareAtPrice: form.compareAtPrice || null,
        }),
      })
      if (res.ok) {
        toast({ title: "Product updated" })
        router.push("/admin/products")
      } else {
        toast({ title: "Failed to update product", variant: "destructive" })
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/admin/products" aria-label="Back to products"><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <h1 className="text-2xl font-bold tracking-tight">Edit Product</h1>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader><CardTitle>Basic Info</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">Product Name</Label>
                  <div className="flex items-center gap-1">
                    <TranslateButton
                      sourceValue={form.nameEn}
                      onTranslated={(v) => setForm({ ...form, nameJa: v })}
                      direction="en-to-ja"
                    />
                    <TranslateButton
                      sourceValue={form.nameJa}
                      onTranslated={(v) => setForm({ ...form, nameEn: v })}
                      direction="ja-to-en"
                    />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="nameEn" className="text-xs text-muted-foreground">English</Label>
                    <Input id="nameEn" value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} required />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="nameJa" className="text-xs text-muted-foreground">Japanese</Label>
                    <Input id="nameJa" value={form.nameJa} onChange={(e) => setForm({ ...form, nameJa: e.target.value })} required />
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">Description</Label>
                  <div className="flex items-center gap-1">
                    <TranslateButton
                      sourceValue={form.descriptionEn}
                      onTranslated={(v) => setForm({ ...form, descriptionJa: v })}
                      direction="en-to-ja"
                    />
                    <TranslateButton
                      sourceValue={form.descriptionJa}
                      onTranslated={(v) => setForm({ ...form, descriptionEn: v })}
                      direction="ja-to-en"
                    />
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="descEn" className="text-xs text-muted-foreground">English</Label>
                    <Textarea id="descEn" value={form.descriptionEn} onChange={(e) => setForm({ ...form, descriptionEn: e.target.value })} required rows={3} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="descJa" className="text-xs text-muted-foreground">Japanese</Label>
                    <Textarea id="descJa" value={form.descriptionJa} onChange={(e) => setForm({ ...form, descriptionJa: e.target.value })} required rows={3} />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Images</CardTitle></CardHeader>
            <CardContent>
              <ImageUpload value={form.images} onChange={(images) => setForm({ ...form, images })} multiple />
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Variants</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="sizes">Sizes (comma-separated)</Label>
                <Input id="sizes" value={form.sizes} onChange={(e) => setForm({ ...form, sizes: e.target.value })} placeholder="XS, S, M, L, XL" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="colors">Colors (comma-separated)</Label>
                <Input id="colors" value={form.colors} onChange={(e) => setForm({ ...form, colors: e.target.value })} placeholder="Red, Blue, Green" />
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">Fabric</Label>
                  <div className="flex items-center gap-1">
                    <TranslateButton
                      sourceValue={form.fabricEn}
                      onTranslated={(v) => setForm({ ...form, fabricJa: v })}
                      direction="en-to-ja"
                    />
                    <TranslateButton
                      sourceValue={form.fabricJa}
                      onTranslated={(v) => setForm({ ...form, fabricEn: v })}
                      direction="ja-to-en"
                    />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="fabricEn" className="text-xs text-muted-foreground">English</Label>
                    <Input id="fabricEn" value={form.fabricEn} onChange={(e) => setForm({ ...form, fabricEn: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="fabricJa" className="text-xs text-muted-foreground">Japanese</Label>
                    <Input id="fabricJa" value={form.fabricJa} onChange={(e) => setForm({ ...form, fabricJa: e.target.value })} />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Pricing & Stock</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="price">Price ($)</Label>
                <Input id="price" type="number" step="0.01" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="compareAt">Compare at Price ($)</Label>
                <Input id="compareAt" type="number" step="0.01" min="0" value={form.compareAtPrice} onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="stock">Stock</Label>
                <Input id="stock" type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Organization</CardTitle></CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={form.categoryId} onValueChange={(v) => setForm({ ...form, categoryId: v })}>
                  <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={String(c.id)}>{c.nameEn}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center justify-between rounded-lg border p-3">
                <div>
                  <Label htmlFor="featured" className="text-sm font-medium">Featured product</Label>
                  <p className="text-xs text-muted-foreground">Show on homepage</p>
                </div>
                <Switch
                  id="featured"
                  checked={form.isFeatured}
                  onCheckedChange={(v) => setForm({ ...form, isFeatured: v })}
                />
              </div>
              <div className="flex items-center justify-between rounded-lg border p-3">
                <div>
                  <Label htmlFor="active" className="text-sm font-medium">Active</Label>
                  <p className="text-xs text-muted-foreground">Visible on store</p>
                </div>
                <Switch
                  id="active"
                  checked={form.isActive}
                  onCheckedChange={(v) => setForm({ ...form, isActive: v })}
                />
              </div>
            </CardContent>
          </Card>

          <Button type="submit" size="lg" className="w-full" disabled={loading}>
            {loading ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </form>
    </div>
  )
}

export default EditProductPage
