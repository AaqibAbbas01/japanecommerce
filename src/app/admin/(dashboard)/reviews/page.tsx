"use client"

import { useEffect, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { toast } from "@/hooks/use-toast"
import { Star, Check, X, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"

const AdminReviewsPage = () => {
  const [reviews, setReviews] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const fetchReviews = () => {
    fetch("/api/admin/reviews")
      .then((r) => r.json())
      .then((d) => setReviews(d.reviews || []))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchReviews() }, [])

  const handleApprove = async (id: number, isApproved: boolean) => {
    const res = await fetch(`/api/admin/reviews/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isApproved }),
    })
    if (res.ok) {
      toast({ title: isApproved ? "Review approved" : "Review rejected" })
      fetchReviews()
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this review?")) return
    await fetch(`/api/admin/reviews/${id}`, { method: "DELETE" })
    toast({ title: "Review deleted" })
    fetchReviews()
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Reviews</h1>
      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Comment</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    Loading...
                  </TableCell>
                </TableRow>
              ) : reviews.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No reviews yet
                  </TableCell>
                </TableRow>
              ) : (
                reviews.map((r: any) => (
                  <TableRow key={r.id}>
                    <TableCell className="max-w-[120px] truncate font-medium">
                      {r.product?.nameEn || "N/A"}
                    </TableCell>
                    <TableCell>{r.user?.name || "N/A"}</TableCell>
                    <TableCell>
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={cn(
                              "h-3.5 w-3.5",
                              i < r.rating ? "fill-amber-400 text-amber-400" : "fill-muted text-muted"
                            )}
                          />
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate text-sm text-muted-foreground">
                      {r.comment || "-"}
                    </TableCell>
                    <TableCell>
                      <Badge variant={r.isApproved ? "success" : "warning"}>
                        {r.isApproved ? "Approved" : "Pending"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        {!r.isApproved && (
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleApprove(r.id, true)}>
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          </Button>
                        )}
                        {r.isApproved && (
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleApprove(r.id, false)}>
                            <X className="h-3.5 w-3.5 text-amber-600" />
                          </Button>
                        )}
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleDelete(r.id)}>
                          <Trash2 className="h-3.5 w-3.5 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

export default AdminReviewsPage
