"use client"

import { useSearchParams } from "next/navigation"
import { DonationInvoice } from "@/components/donation-invoice"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle, Home, Heart } from "lucide-react"
import Link from "next/link"
import { useEffect, useState, useMemo } from "react"

export default function DonationSuccessPage() {
  const searchParams = useSearchParams()
  const [donation, setDonation] = useState(null)

  const donationParams = useMemo(
    () => ({
      id: searchParams.get("id"),
      amount: searchParams.get("amount"),
      name: searchParams.get("name"),
      email: searchParams.get("email"),
      project: searchParams.get("project"),
      method: searchParams.get("method"),
      anonymous: searchParams.get("anonymous"),
    }),
    [searchParams],
  )

  useEffect(() => {
    if (donationParams.id) {
      const sampleDonation = {
        id: donationParams.id,
        amount: Number(donationParams.amount) || 50000,
        currency: "NGN",
        donor_name: donationParams.name || "John Doe",
        donor_email: donationParams.email || "john@example.com",
        project: donationParams.project || "General Fund",
        payment_method: donationParams.method || "Paystack",
        payment_status: "completed",
        created_at: new Date().toISOString(),
        transaction_id: `TXN_${Date.now()}`,
        is_anonymous: donationParams.anonymous === "true",
      }
      setDonation(sampleDonation)
    }
  }, [
    donationParams.id,
    donationParams.amount,
    donationParams.name,
    donationParams.email,
    donationParams.project,
    donationParams.method,
    donationParams.anonymous,
  ])

  if (!donation) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <Card className="max-w-md mx-auto">
          <CardContent className="p-6 text-center">
            <p>Loading donation details...</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container px-4 max-w-4xl mx-auto space-y-8">
        {/* Success Message */}
        <Card className="bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-800">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <CheckCircle className="h-16 w-16 text-green-600" />
            </div>
            <CardTitle className="text-2xl text-green-800 dark:text-green-200">Thank You for Your Donation!</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-green-700 dark:text-green-300">
              Your generous contribution of <strong>₦{Number(donation.amount).toLocaleString()}</strong> has been
              successfully processed.
            </p>
            <p className="text-green-600 dark:text-green-400">
              You will receive an email confirmation shortly with your tax-deductible receipt.
            </p>
          </CardContent>
        </Card>

        {/* Invoice */}
        <DonationInvoice donation={donation} />

        {/* Action Buttons */}
        <div className="flex justify-center space-x-4">
          <Button asChild variant="outline">
            <Link href="/">
              <Home className="mr-2 h-4 w-4" />
              Back to Home
            </Link>
          </Button>
          <Button asChild>
            <Link href="/donate">
              <Heart className="mr-2 h-4 w-4" />
              Donate Again
            </Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
