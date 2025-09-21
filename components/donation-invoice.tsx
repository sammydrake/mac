"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Download, Printer as Print } from "lucide-react"
import { getAdminSettings } from "@/lib/data-storage"

interface DonationInvoiceProps {
  donation: {
    id: string
    amount: number
    currency: string
    donor_name: string
    donor_email: string
    project: string
    payment_method: string
    payment_status: string
    created_at: string
    transaction_id?: string
    is_anonymous?: boolean
  }
}

export function DonationInvoice({ donation }: DonationInvoiceProps) {
  const [settings, setSettings] = useState({
    site_name: "Mac Anthony Charity Foundation",
    contact_email: "info@macanthonycharityfoundation.org",
    contact_phone: "+234 (0) 704-153-0578",
  })

  useEffect(() => {
    const loadSettings = () => {
      const adminSettings = getAdminSettings()
      if (adminSettings) {
        setSettings({
          site_name: adminSettings.site_name || "Mac Anthony Charity Foundation",
          contact_email: adminSettings.contact_email || "info@macanthonycharityfoundation.org",
          contact_phone: adminSettings.contact_phone || "+234 (0) 704-153-0578",
        })
      }
    }

    loadSettings()

    // Listen for settings changes
    const handleStorageChange = () => {
      loadSettings()
    }

    window.addEventListener("storage", handleStorageChange)
    window.addEventListener("localStorageChange", handleStorageChange)

    return () => {
      window.removeEventListener("storage", handleStorageChange)
      window.removeEventListener("localStorageChange", handleStorageChange)
    }
  }, [])

  const handlePrint = () => {
    window.print()
  }

  const handleDownload = () => {
    // Create invoice content
    const invoiceContent = `
      ${settings.site_name}
      Tax-Deductible Donation Receipt
      
      Receipt #${donation.id}
      Date: ${new Date(donation.created_at).toLocaleDateString()}
      
      Donor Information:
      Name: ${donation.is_anonymous ? "Anonymous Donor" : donation.donor_name}
      ${!donation.is_anonymous ? `Email: ${donation.donor_email}` : ""}
      
      Donation Details:
      Project: ${donation.project}
      Payment Method: ${donation.payment_method}
      ${donation.transaction_id ? `Transaction ID: ${donation.transaction_id}` : ""}
      
      Amount: ₦${Number(donation.amount).toLocaleString()}
      Status: ${donation.payment_status.toUpperCase()}
      
      Thank you for your generous donation!
      This receipt serves as proof of your tax-deductible donation to ${settings.site_name}.
      
      Contact us: ${settings.contact_email} | ${settings.contact_phone}
    `

    // Create and download the file
    const blob = new Blob([invoiceContent], { type: "text/plain" })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `donation-receipt-${donation.id}.txt`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  }

  return (
    <Card className="max-w-2xl mx-auto bg-card/50 backdrop-blur-sm border-border/50">
      <CardHeader className="text-center space-y-4">
        <div className="flex justify-center">
          <img
            src="/mac-anthony-charity-logo.png"
            alt="Mac Anthony Charity Foundation Logo"
            className="h-16 w-16 object-contain"
          />
        </div>
        <div>
          <CardTitle className="text-2xl">{settings.site_name}</CardTitle>
          <p className="text-muted-foreground">Tax-Deductible Donation Receipt</p>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="font-medium">Receipt Number</p>
            <p className="text-muted-foreground">#{donation.id}</p>
          </div>
          <div>
            <p className="font-medium">Date</p>
            <p className="text-muted-foreground">{new Date(donation.created_at).toLocaleDateString()}</p>
          </div>
        </div>

        <Separator />

        <div className="space-y-4">
          <div>
            <p className="font-medium">Donor Information</p>
            <p className="text-muted-foreground">{donation.is_anonymous ? "Anonymous Donor" : donation.donor_name}</p>
            {!donation.is_anonymous && <p className="text-muted-foreground text-sm">{donation.donor_email}</p>}
          </div>

          <div>
            <p className="font-medium">Donation Details</p>
            <p className="text-muted-foreground">Project: {donation.project}</p>
            <p className="text-muted-foreground">Payment Method: {donation.payment_method}</p>
            {donation.transaction_id && (
              <p className="text-muted-foreground text-sm">Transaction ID: {donation.transaction_id}</p>
            )}
          </div>
        </div>

        <Separator />

        <div className="text-center space-y-2">
          <p className="text-sm text-muted-foreground">Total Amount</p>
          <p className="text-3xl font-bold text-primary">₦{Number(donation.amount).toLocaleString()}</p>
          <Badge variant={donation.payment_status === "completed" ? "default" : "secondary"}>
            {donation.payment_status.toUpperCase()}
          </Badge>
        </div>

        <Separator />

        <div className="text-center text-sm text-muted-foreground space-y-2">
          <p>
            <strong>Thank you for your generous donation!</strong>
          </p>
          <p>This receipt serves as proof of your tax-deductible donation.</p>
          <p>
            Contact us: {settings.contact_email} | {settings.contact_phone}
          </p>
        </div>

        <div className="flex justify-center space-x-4 pt-4">
          <Button onClick={handlePrint} variant="outline">
            <Print className="mr-2 h-4 w-4" />
            Print
          </Button>
          <Button onClick={handleDownload}>
            <Download className="mr-2 h-4 w-4" />
            Download PDF
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
