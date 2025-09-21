"use client"

import { useState, useEffect } from "react"
import { supabase } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Search, Filter, Download, DollarSign, TrendingUp } from "lucide-react"
import * as XLSX from "xlsx"

export default function DonationsPage() {
  const [donations, setDonations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadDonations = async () => {
      try {
        const { data, error } = await supabase.from("donations").select("*")

        if (error) {
          console.error("Supabase error fetching donations:", error)
          return
        }

        if (data) {
          setDonations(data)
        }
      } catch (err) {
        console.error("Unexpected error:", err)
      } finally {
        setLoading(false)
      }
    }

    loadDonations()

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "donations") loadDonations()
    }

    const handleDataChange = () => loadDonations()

    window.addEventListener("storage", handleStorageChange)
    window.addEventListener("donationsUpdated", handleDataChange)

    return () => {
      window.removeEventListener("storage", handleStorageChange)
      window.removeEventListener("donationsUpdated", handleDataChange)
    }
  }, [])

  if (loading) return <div className="flex items-center justify-center h-64">Loading donations...</div>

  // Calculate totals
  const totalAmount = donations?.reduce((sum, d) => sum + Number(d.amount), 0) || 0
  const completedDonations = donations?.filter((d) => d.status === "completed") || []
  const completedAmount = completedDonations.reduce((sum, d) => sum + Number(d.amount), 0)

  const getStatusBadgeVariant = (status: string | null | undefined) => {
    switch (status) {
      case "completed": return "default"
      case "pending": return "secondary"
      case "failed": return "destructive"
      case "refunded": return "outline"
      default: return "secondary"
    }
  }

  // Export to Excel
  const exportReport = () => {
    if (!donations?.length) {
      alert("No donations to export")
      return
    }

    const data = donations.map((d) => ({
      Donor: d.is_anonymous ? "Anonymous" : d.profiles?.full_name || d.donor_name || "Unknown",
      Email: d.is_anonymous ? "" : d.profiles?.email || d.donor_email || "",
      Amount: d.amount,
      Currency: d.currency,
      Project: d.projects?.title || d.project_id || "General Fund",
      Method: d.payment_method || "N/A",
      Status: d.status || "N/A",
      Date: new Date(d.created_at).toLocaleString(),
    }))

    const ws = XLSX.utils.json_to_sheet(data)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, "Donations")
    XLSX.writeFile(wb, `donations_report_${Date.now()}.xlsx`)
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Donation Management</h1>
          <p className="text-muted-foreground">Track and manage all donations</p>
        </div>
        <Button onClick={exportReport}>
          <Download className="mr-2 h-4 w-4" />
          Export Report
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Donations</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦{totalAmount.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">All time donations</p>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦{completedAmount.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">{completedDonations.length} successful donations</p>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Donation</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ₦{completedDonations.length ? Math.round(completedAmount / completedDonations.length).toLocaleString() : 0}
            </div>
            <p className="text-xs text-muted-foreground">Per completed donation</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search donations..." className="pl-10" />
            </div>
            <div className="flex items-center space-x-2">
              <Select defaultValue="all">
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                  <SelectItem value="refunded">Refunded</SelectItem>
                </SelectContent>
              </Select>
              <Select defaultValue="all">
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Methods</SelectItem>
                  <SelectItem value="paystack">Paystack</SelectItem>
                  <SelectItem value="flutterwave">Flutterwave</SelectItem>
                  <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="icon">
                <Filter className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Donations Table */}
      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardHeader>
          <CardTitle>All Donations ({donations?.length || 0})</CardTitle>
          <CardDescription>Complete donation history</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Donor</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Project</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {donations?.map((donation) => (
                <TableRow key={donation.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">
                        {donation.is_anonymous
                          ? "Anonymous"
                          : donation.profiles?.full_name || donation.donor_name || "Unknown"}
                      </div>
                      {!donation.is_anonymous && (
                        <div className="text-sm text-muted-foreground">
                          {donation.profiles?.email || donation.donor_email}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">₦{Number(donation.amount).toLocaleString()}</div>
                    <div className="text-sm text-muted-foreground">{donation.currency}</div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">{donation.projects?.title || donation.project_id || "General Fund"}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{donation.payment_method?.toUpperCase() || "N/A"}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getStatusBadgeVariant(donation.status)}>
                      {donation.status?.toUpperCase() || "UNKNOWN"}
                    </Badge>
                  </TableCell>
                  <TableCell>{new Date(donation.created_at).toLocaleDateString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {!donations?.length && (
            <div className="text-center py-8 text-muted-foreground">
              <DollarSign className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No donations found</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
