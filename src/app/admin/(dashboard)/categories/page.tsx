"use client"

import { useEffect, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog"
import { ImageUpload } from "@/components/admin/image-upload"
import { TranslateButton } from "@/components/admin/translate-button"
import { toast } from "@/hooks/use-toast"
import { Plus, Pencil, Trash2 } from "lucide-react"
import type { Category } from "@/db/schema"

const AdminCategoriesPage = () => {
  const [categories, setCategories] = useState<Category[]>([])
  const [open, setOpen] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [form, setForm] = useState({
    nameEn: "",
    nameJa: "",
    descriptionEn: "",
    descriptionJa: "",
    imageUrl: "",
    sortOrder: 0,
    isActive: true,
  })

  const fetchCategories = () => {
    fetch("/api/admin/categories")
      .then((r) => r.json())
      .then((d) => setCategories(d.categories || []))
  }

  useEffect(() => { fetchCategories() }, [])

  const resetForm = () => {
    setForm({ nameEn: "", nameJa: "", descriptionEn: "", descriptionJa: "", imageUrl: "", sortOrder: 0, isActive: true })
    setEditId(null)
  }

  const handleEdit = (cat: Category) => {
    setEditId(cat.id)
    setForm({
      nameEn: cat.nameEn,
      nameJa: cat.nameJa,
      descriptionEn: cat.descriptionEn || "",
      descriptionJa: cat.descriptionJa || "",
      imageUrl: cat.imageUrl || "",
      sortOrder: cat.sortOrder,
      isActive: cat.isActive,
    })
    setOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const url = editId ? `/api/admin/categories/${editId}` : "/api/admin/categories"
    const method = editId ? "PUT" : "POST"
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })
    if (res.ok) {
      toast({ title: editId ? "Category updated" : "Category created" })
      resetForm()
      setOpen(false)
      fetchCategories()
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this category?")) return
    const res = await fetch(`/api/admin/categories/${id}`, { method: "DELETE" })
    if (res.ok) {
      toast({ title: "Category deleted" })
      fetchCategories()
    } else {
      toast({ title: "Cannot delete - products may reference this category", variant: "destructive" })
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Categories</h1>
          <p className="text-sm text-muted-foreground">Organize your product catalog</p>
        </div>
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) resetForm() }}>
          <DialogTrigger asChild>
            <Button><Plus className="mr-2 h-4 w-4" /> Add Category</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editId ? "Edit Category" : "Add Category"}</DialogTitle>
              <DialogDescription>Fill in the details for the category</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Name */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">Name</Label>
                  <div className="flex items-center gap-1">
                    <TranslateButton sourceValue={form.nameEn} onTranslated={(v) => setForm({ ...form, nameJa: v })} direction="en-to-ja" />
                    <TranslateButton sourceValue={form.nameJa} onTranslated={(v) => setForm({ ...form, nameEn: v })} direction="ja-to-en" />
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">English</Label>
                    <Input value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} required />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">Japanese</Label>
                    <Input value={form.nameJa} onChange={(e) => setForm({ ...form, nameJa: e.target.value })} required />
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">Description</Label>
                  <div className="flex items-center gap-1">
                    <TranslateButton sourceValue={form.descriptionEn} onTranslated={(v) => setForm({ ...form, descriptionJa: v })} direction="en-to-ja" />
                    <TranslateButton sourceValue={form.descriptionJa} onTranslated={(v) => setForm({ ...form, descriptionEn: v })} direction="ja-to-en" />
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">English</Label>
                    <Input value={form.descriptionEn} onChange={(e) => setForm({ ...form, descriptionEn: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">Japanese</Label>
                    <Input value={form.descriptionJa} onChange={(e) => setForm({ ...form, descriptionJa: e.target.value })} />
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
              <div className="space-y-2">
                <Label>Sort Order</Label>
                <Input type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: parseInt(e.target.value) || 0 })} />
              </div>
              <div className="flex items-center justify-between rounded-lg border p-3">
                <div>
                  <Label className="text-sm font-medium">Active</Label>
                  <p className="text-xs text-muted-foreground">Show on storefront</p>
                </div>
                <Switch checked={form.isActive} onCheckedChange={(v) => setForm({ ...form, isActive: v })} />
              </div>
              <Button type="submit" className="w-full">
                {editId ? "Save Changes" : "Create Category"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name (EN)</TableHead>
                <TableHead>Name (JA)</TableHead>
                <TableHead>Order</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categories.map((cat) => (
                <TableRow key={cat.id}>
                  <TableCell className="font-medium">{cat.nameEn}</TableCell>
                  <TableCell>{cat.nameJa}</TableCell>
                  <TableCell>{cat.sortOrder}</TableCell>
                  <TableCell>
                    <Badge variant={cat.isActive ? "success" : "secondary"}>
                      {cat.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(cat)} aria-label="Edit category">
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(cat.id)} aria-label="Delete category">
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

export default AdminCategoriesPage
