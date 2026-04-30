"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog"
import { ImageUpload } from "@/components/admin/image-upload"
import { TranslateButton } from "@/components/admin/translate-button"
import { toast } from "@/hooks/use-toast"
import { Plus, Pencil, Trash2 } from "lucide-react"
import { normalizeImageUrl } from "@/lib/utils"
import type { Banner } from "@/db/schema"

const pagePlacements = [
  { value: "*", label: "All storefront pages" },
  { value: "/", label: "Homepage only" },
  { value: "/products", label: "Product listing" },
  { value: "/products/*", label: "All product pages" },
  { value: "/categories/*", label: "All category pages" },
  { value: "/search", label: "Search page" },
  { value: "/wishlist", label: "Wishlist page" },
  { value: "/checkout", label: "Checkout page" },
  { value: "/orders", label: "Orders page" },
  { value: "/login", label: "Login page" },
  { value: "/register", label: "Register page" },
]

const getPlacementLabel = (value: string) =>
  pagePlacements.find((item) => item.value === value)?.label || value

const AdminBannersPage = () => {
  const [banners, setBanners] = useState<Banner[]>([])
  const [open, setOpen] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [form, setForm] = useState({
    pagePath: "*",
    titleEn: "", titleJa: "", subtitleEn: "", subtitleJa: "",
    imageUrl: "", linkUrl: "", ctaEn: "", ctaJa: "",
    isActive: true, sortOrder: 0,
  })

  const fetchBanners = () => {
    fetch("/api/admin/banners").then((r) => r.json()).then((d) => setBanners(d.banners || []))
  }

  useEffect(() => { fetchBanners() }, [])

  const resetForm = () => {
    setForm({ pagePath: "*", titleEn: "", titleJa: "", subtitleEn: "", subtitleJa: "", imageUrl: "", linkUrl: "", ctaEn: "", ctaJa: "", isActive: true, sortOrder: 0 })
    setEditId(null)
  }

  const handleEdit = (b: Banner) => {
    setEditId(b.id)
    setForm({
      pagePath: b.pagePath || "*",
      titleEn: b.titleEn, titleJa: b.titleJa,
      subtitleEn: b.subtitleEn || "", subtitleJa: b.subtitleJa || "",
      imageUrl: b.imageUrl, linkUrl: b.linkUrl || "",
      ctaEn: b.ctaEn || "", ctaJa: b.ctaJa || "",
      isActive: b.isActive, sortOrder: b.sortOrder,
    })
    setOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const url = editId ? `/api/admin/banners/${editId}` : "/api/admin/banners"
    const method = editId ? "PUT" : "POST"
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })
    if (res.ok) {
      toast({ title: editId ? "Banner updated" : "Banner created" })
      resetForm()
      setOpen(false)
      fetchBanners()
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this banner?")) return
    await fetch(`/api/admin/banners/${id}`, { method: "DELETE" })
    toast({ title: "Banner deleted" })
    fetchBanners()
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Banners</h1>
          <p className="text-sm text-muted-foreground">Manage hero carousel slides by page</p>
        </div>
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) resetForm() }}>
          <DialogTrigger asChild>
            <Button><Plus className="mr-2 h-4 w-4" /> Add Banner</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{editId ? "Edit Banner" : "Add Banner"}</DialogTitle>
              <DialogDescription>Configure banner display settings</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
              <div className="space-y-2">
                <Label>Page placement</Label>
                <select
                  value={form.pagePath}
                  onChange={(e) => setForm({ ...form, pagePath: e.target.value })}
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {pagePlacements.map((placement) => (
                    <option key={placement.value} value={placement.value}>
                      {placement.label}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-muted-foreground">
                  Use a wildcard placement for whole sections, like all product or category pages.
                </p>
              </div>

              {/* Title */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">Title</Label>
                  <div className="flex items-center gap-1">
                    <TranslateButton sourceValue={form.titleEn} onTranslated={(v) => setForm({ ...form, titleJa: v })} direction="en-to-ja" />
                    <TranslateButton sourceValue={form.titleJa} onTranslated={(v) => setForm({ ...form, titleEn: v })} direction="ja-to-en" />
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">English</Label>
                    <Input value={form.titleEn} onChange={(e) => setForm({ ...form, titleEn: e.target.value })} required />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">Japanese</Label>
                    <Input value={form.titleJa} onChange={(e) => setForm({ ...form, titleJa: e.target.value })} required />
                  </div>
                </div>
              </div>

              {/* Subtitle */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">Subtitle</Label>
                  <div className="flex items-center gap-1">
                    <TranslateButton sourceValue={form.subtitleEn} onTranslated={(v) => setForm({ ...form, subtitleJa: v })} direction="en-to-ja" />
                    <TranslateButton sourceValue={form.subtitleJa} onTranslated={(v) => setForm({ ...form, subtitleEn: v })} direction="ja-to-en" />
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">English</Label>
                    <Input value={form.subtitleEn} onChange={(e) => setForm({ ...form, subtitleEn: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">Japanese</Label>
                    <Input value={form.subtitleJa} onChange={(e) => setForm({ ...form, subtitleJa: e.target.value })} />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Image</Label>
                <ImageUpload
                  value={form.imageUrl ? [form.imageUrl] : []}
                  onChange={(urls) => setForm({ ...form, imageUrl: urls[0] || "" })}
                />
              </div>

              {/* CTA */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">CTA Button</Label>
                  <div className="flex items-center gap-1">
                    <TranslateButton sourceValue={form.ctaEn} onTranslated={(v) => setForm({ ...form, ctaJa: v })} direction="en-to-ja" />
                    <TranslateButton sourceValue={form.ctaJa} onTranslated={(v) => setForm({ ...form, ctaEn: v })} direction="ja-to-en" />
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">English</Label>
                    <Input value={form.ctaEn} onChange={(e) => setForm({ ...form, ctaEn: e.target.value })} placeholder="Shop Now" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">Japanese</Label>
                    <Input value={form.ctaJa} onChange={(e) => setForm({ ...form, ctaJa: e.target.value })} placeholder="今すぐ購入" />
                  </div>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Link URL</Label>
                  <Input value={form.linkUrl} onChange={(e) => setForm({ ...form, linkUrl: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Sort Order</Label>
                  <Input type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: parseInt(e.target.value) || 0 })} />
                </div>
              </div>

              <div className="flex items-center justify-between rounded-lg border p-3">
                <div>
                  <Label className="text-sm font-medium">Active</Label>
                  <p className="text-xs text-muted-foreground">Show on storefront</p>
                </div>
                <Switch checked={form.isActive} onCheckedChange={(v) => setForm({ ...form, isActive: v })} />
              </div>

              <Button type="submit" className="w-full">
                {editId ? "Save Changes" : "Create Banner"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {banners.map((b) => (
          <Card key={b.id} className="overflow-hidden transition-shadow hover:shadow-md">
            <div className="relative aspect-video">
              <Image src={normalizeImageUrl(b.imageUrl)} alt={b.titleEn} fill className="object-cover" sizes="400px" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-3 left-3 right-3">
                <p className="font-serif text-sm font-bold text-white">{b.titleEn}</p>
                {b.subtitleEn && (
                  <p className="text-xs text-white/80 truncate">{b.subtitleEn}</p>
                )}
              </div>
              <Badge
                variant={b.isActive ? "success" : "secondary"}
                className="absolute right-2 top-2"
              >
                {b.isActive ? "Active" : "Inactive"}
              </Badge>
              <Badge className="absolute left-2 top-2 bg-white/90 text-foreground hover:bg-white/90">
                {getPlacementLabel(b.pagePath || "*")}
              </Badge>
            </div>
            <CardContent className="flex items-center justify-between p-3">
              <span className="text-xs text-muted-foreground">
                {b.pagePath || "*"} · Order: {b.sortOrder}
              </span>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(b)} aria-label="Edit banner">
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleDelete(b.id)} aria-label="Delete banner">
                  <Trash2 className="h-3.5 w-3.5 text-destructive" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

export default AdminBannersPage
