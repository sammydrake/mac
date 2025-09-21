"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Mail, CheckCircle } from "lucide-react"

export function NewsletterSignup() {
  const [email, setEmail] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubscribed, setIsSubscribed] = useState(false)

  useEffect(() => {
    if (isSubscribed) {
      const timer = setTimeout(() => {
        setIsSubscribed(false)
      }, 3000)

      return () => clearTimeout(timer)
    }
  }, [isSubscribed])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      // Simulate API call delay
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Store subscription in localStorage for demo
      const subscriptions = JSON.parse(localStorage.getItem("newsletter-subscriptions") || "[]")
      subscriptions.push({
        email,
        status: "active",
        subscribedAt: new Date().toISOString(),
      })
      localStorage.setItem("newsletter-subscriptions", JSON.stringify(subscriptions))

      window.dispatchEvent(new CustomEvent("newsletterUpdated"))

      setIsSubscribed(true)
      setEmail("")
    } catch (error) {
      console.error("Error subscribing to newsletter:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isSubscribed) {
    return (
      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardContent className="pt-6">
          <div className="text-center">
            <CheckCircle className="h-8 w-8 text-green-500 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Thank you for subscribing!</p>
            <Button variant="ghost" size="sm" onClick={() => setIsSubscribed(false)} className="mt-2 text-xs">
              Subscribe another email
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border/50">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Mail className="h-5 w-5 text-primary" />
          <CardTitle className="text-lg">Stay Updated</CardTitle>
        </div>
        <CardDescription>Get the latest news about our projects and impact delivered to your inbox</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="flex-1"
          />
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "..." : "Subscribe"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
