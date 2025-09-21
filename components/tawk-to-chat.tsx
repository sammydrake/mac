"use client"

import { useEffect, useState } from "react"
import { getTawkToSettings, type TawkToSettings } from "@/lib/data-storage"

export function TawkToChat() {
  const [settings, setSettings] = useState<TawkToSettings | null>(null)

  useEffect(() => {
    const loadSettings = () => {
      const tawkSettings = getTawkToSettings()
      setSettings(tawkSettings)
    }

    loadSettings()

    const handleStorageChange = (e: CustomEvent) => {
      if (e.detail.key === "tawk_settings") {
        loadSettings()
      }
    }

    window.addEventListener("localStorageChange", handleStorageChange as EventListener)
    return () => window.removeEventListener("localStorageChange", handleStorageChange as EventListener)
  }, [])

  useEffect(() => {
    if (!settings || !settings.is_enabled || !settings.property_id.trim()) {
      return
    }

    // Remove existing Tawk.to script if it exists
    const existingScript = document.querySelector('script[src*="embed.tawk.to"]')
    if (existingScript) {
      document.head.removeChild(existingScript)
    }

    const script = document.createElement("script")
    script.async = true
    script.src = `https://embed.tawk.to/${settings.property_id}/1hqr8p8q8`
    script.charset = "UTF-8"
    script.setAttribute("crossorigin", "*")

    // Add script to document head
    document.head.appendChild(script)

    // Initialize Tawk_API if it doesn't exist
    if (typeof window !== "undefined") {
      ;(window as any).Tawk_API = (window as any).Tawk_API || {}
      ;(window as any).Tawk_LoadStart = new Date()
      ;(window as any).Tawk_API.onLoad = () => {
        console.log("[v0] Tawk.to chat widget loaded successfully")

        // Apply widget position
        if (settings.widget_position === "bottom-left") {
          ;(window as any).Tawk_API.setAttributes({
            position: "bl",
          })
        }

        // Apply widget color
        if (settings.widget_color) {
          ;(window as any).Tawk_API.customStyle = {
            visibility: {
              desktop: {
                position: settings.widget_position === "bottom-left" ? "bl" : "br",
                xOffset: 20,
                yOffset: 20,
              },
              mobile: {
                position: settings.widget_position === "bottom-left" ? "bl" : "br",
                xOffset: 10,
                yOffset: 10,
              },
            },
          }
        }
      }
      ;(window as any).Tawk_API.onOfflineSubmit = () => {
        if (settings.offline_message) {
          ;(window as any).Tawk_API.addEvent("Offline message", {
            message: settings.offline_message,
          })
        }
      }

      // Set visitor information
      ;(window as any).Tawk_API.setAttributes = {
        name: "Website Visitor",
        email: "",
        hash: "",
      }
    }

    // Cleanup function
    return () => {
      const scriptToRemove = document.querySelector('script[src*="embed.tawk.to"]')
      if (scriptToRemove) {
        document.head.removeChild(scriptToRemove)
      }
    }
  }, [settings])

  return null // This component doesn't render anything visible
}
