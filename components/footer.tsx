"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Mail, Phone, MapPin, Facebook, Twitter, Instagram, Linkedin } from "lucide-react"
import { Button } from "@/components/ui/button"
import { NewsletterSignup } from "@/components/newsletter-signup"
import { getAdminSettings } from "@/lib/data-storage"

export function Footer() {
  const [settings, setSettings] = useState({
    site_name: "Mac Anthony Charity Foundation",
    contact_email: "info@macanthonycharityfoundation.org",
    contact_phone: "+234 704 153 0578",
  })

  useEffect(() => {
    const loadSettings = () => {
      const adminSettings = getAdminSettings()
      if (adminSettings) {
        setSettings({
          site_name: adminSettings.site_name || "Mac Anthony Charity Foundation",
          contact_email: adminSettings.contact_email || "info@macanthonycharityfoundation.org",
          contact_phone: adminSettings.contact_phone || "+234 704 153 0578",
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

  return (
    <footer className="bg-card/50 backdrop-blur-sm border-t border-border/40">
      <div className="container px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="flex h-10 w-10 items-center justify-center">
                <img
                  src="/mac-anthony-charity-logo.png"
                  alt="Mac Anthony Charity Foundation Logo"
                  className="h-10 w-10 object-contain"
                />
              </div>
              <span className="text-xl font-bold">{settings.site_name}</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Making a difference in communities worldwide through sustainable projects and volunteer initiatives.
            </p>
            <div className="flex space-x-2">
              <Button variant="ghost" size="icon">
                <Facebook className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon">
                <Twitter className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon">
                <Instagram className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon">
                <Linkedin className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/about" className="text-muted-foreground hover:text-primary transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/projects" className="text-muted-foreground hover:text-primary transition-colors">
                  Our Projects
                </Link>
              </li>
              <li>
                <Link href="/volunteer" className="text-muted-foreground hover:text-primary transition-colors">
                  Volunteer
                </Link>
              </li>
              <li>
                <Link href="/events" className="text-muted-foreground hover:text-primary transition-colors">
                  Events
                </Link>
              </li>
              <li>
                <Link href="/blog" className="text-muted-foreground hover:text-primary transition-colors">
                  Blog
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Contact Info</h3>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center space-x-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">{settings.contact_email}</span>
              </li>
              <li className="flex items-center space-x-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">{settings.contact_phone}</span>
              </li>
              <li className="flex items-start space-x-2">
                <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                <span className="text-muted-foreground">
                  No 3. Gboyega. Awomolo Close, Canaan Estate, Life Camp, <br />
                  Abuja Fct, Nigeria
                </span>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="space-y-4">
            <NewsletterSignup />
          </div>
        </div>

        <div className="border-t border-border/40 mt-8 pt-8 text-center text-sm text-muted-foreground">
          <p>
            &copy; 2024 {settings.site_name}. All rights reserved. |
            <Link href="/privacy" className="hover:text-primary transition-colors ml-1 mr-1">
              Privacy Policy
            </Link>{" "}
            |
            <Link href="/terms" className="hover:text-primary transition-colors ml-1">
              Terms of Service
            </Link>
          </p>
        </div>
      </div>
    </footer>
  )
}
