"use client"
import type React from "react"
import { AdminSidebar } from "@/components/admin/admin-sidebar"
import { useState, useEffect } from "react"
import { cn } from "@/lib/utils"

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  useEffect(() => {
    const savedState = localStorage.getItem("admin-sidebar-collapsed")
    if (savedState) {
      setIsCollapsed(JSON.parse(savedState))
    }

    // Listen for storage changes to sync sidebar state
    const handleStorageChange = () => {
      const savedState = localStorage.getItem("admin-sidebar-collapsed")
      if (savedState) {
        setIsCollapsed(JSON.parse(savedState))
      }
    }

    window.addEventListener("storage", handleStorageChange)

    // Custom event listener for same-tab updates
    const handleSidebarToggle = (event: CustomEvent) => {
      setIsCollapsed(event.detail.isCollapsed)
    }

    const handleMobileMenuToggle = (event: CustomEvent) => {
      setIsMobileMenuOpen(event.detail.isOpen)
    }

    window.addEventListener("sidebar-toggle", handleSidebarToggle as EventListener)
    window.addEventListener("mobile-menu-toggle", handleMobileMenuToggle as EventListener)

    return () => {
      window.removeEventListener("storage", handleStorageChange)
      window.removeEventListener("sidebar-toggle", handleSidebarToggle as EventListener)
      window.removeEventListener("mobile-menu-toggle", handleMobileMenuToggle as EventListener)
    }
  }, [])

  return (
    <div className="min-h-screen bg-background">
      <div className="flex">
        <AdminSidebar />
        <main
          className={cn(
            "flex-1 transition-all duration-300",
            // Desktop sidebar spacing
            "lg:ml-16 xl:ml-64",
            // Tablet and desktop collapsed/expanded states
            "md:ml-16",
            isCollapsed ? "lg:ml-16" : "lg:ml-16 xl:ml-64",
            // Mobile: full width when menu is closed, account for overlay when open
            "ml-0",
          )}
        >
          <div className="p-3 sm:p-4 lg:p-6 xl:p-8">{children}</div>
        </main>

        {isMobileMenuOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={() => {
              setIsMobileMenuOpen(false)
              window.dispatchEvent(
                new CustomEvent("mobile-menu-toggle", {
                  detail: { isOpen: false },
                }),
              )
            }}
          />
        )}
      </div>
    </div>
  )
}
