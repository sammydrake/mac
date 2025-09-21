"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import Image from "next/image"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  LayoutDashboard,
  Users,
  FolderOpen,
  DollarSign,
  FileText,
  Calendar,
  Mail,
  MessageSquare,
  Settings,
  LogOut,
  ChevronDown,
  Navigation,
  Heart,
  UserCheck,
  CreditCard,
  Presentation,
  MessageCircle,
  Menu,
  X,
  HandHeart,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { useState, useEffect } from "react"

const navigation = [
  {
    name: "Overview",
    href: "/admin",
    icon: LayoutDashboard,
  },
  {
    name: "Users",
    href: "/admin/users",
    icon: Users,
  },
  {
    name: "Projects",
    href: "/admin/projects",
    icon: FolderOpen,
  },
  {
    name: "Donations",
    href: "/admin/donations",
    icon: DollarSign,
  },
  {
    name: "Project Supporters",
    href: "/admin/project-supporters",
    icon: HandHeart,
  },
  {
    name: "Payment Gateways",
    href: "/admin/payment-gateways",
    icon: CreditCard,
  },
  {
    name: "Blog Posts",
    href: "/admin/blog",
    icon: FileText,
  },
  {
    name: "Events",
    href: "/admin/events",
    icon: Calendar,
  },
  {
    name: "Event Registrations",
    href: "/admin/event-registrations",
    icon: UserCheck,
  },
  {
    name: "Carousel Slides",
    href: "/admin/carousel-slides",
    icon: Presentation,
  },
  {
    name: "Gallery",
    href: "/admin/gallery",
    icon: Heart,
  },
  {
    name: "Volunteers",
    href: "/admin/volunteers",
    icon: Users,
  },
  {
    name: "Contacts",
    href: "/admin/contacts",
    icon: MessageSquare,
  },
  {
    name: "Newsletter",
    href: "/admin/newsletter",
    icon: Mail,
  },
  {
    name: "Tawk.to Settings",
    href: "/admin/tawk-settings",
    icon: MessageCircle,
  },
  {
    name: "Navigation",
    href: "/admin/navigation",
    icon: Navigation,
  },
  {
    name: "Settings",
    href: "/admin/settings",
    icon: Settings,
  },
]

export function AdminSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  useEffect(() => {
    const savedState = localStorage.getItem("admin-sidebar-collapsed")
    if (savedState) {
      setIsCollapsed(JSON.parse(savedState))
    }
  }, [])

  const toggleSidebar = () => {
    if (window.innerWidth < 1024) {
      // Mobile/tablet
      const newMobileState = !isMobileMenuOpen
      setIsMobileMenuOpen(newMobileState)
      window.dispatchEvent(
        new CustomEvent("mobile-menu-toggle", {
          detail: { isOpen: newMobileState },
        }),
      )
    } else {
      // Desktop
      const newState = !isCollapsed
      setIsCollapsed(newState)
      localStorage.setItem("admin-sidebar-collapsed", JSON.stringify(newState))
      window.dispatchEvent(
        new CustomEvent("sidebar-toggle", {
          detail: { isCollapsed: newState },
        }),
      )
    }
  }

  const handleSignOut = () => {
    localStorage.removeItem("demo-user")
    router.push("/")
  }

  const handleNavClick = () => {
    if (window.innerWidth < 1024 && isMobileMenuOpen) {
      setIsMobileMenuOpen(false)
      window.dispatchEvent(
        new CustomEvent("mobile-menu-toggle", {
          detail: { isOpen: false },
        }),
      )
    }
  }

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={toggleSidebar}
        className="fixed top-4 left-4 z-50 h-8 w-8 p-0 lg:hidden bg-card/80 backdrop-blur-sm border border-border/50"
      >
        {isMobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
      </Button>

      <div
        className={cn(
          "bg-card/50 backdrop-blur-sm border-r border-border/50 transition-all duration-300 flex flex-col",
          // Mobile: overlay behavior
          "fixed inset-y-0 left-0 z-50 w-64",
          "lg:relative lg:z-auto",
          // Desktop: normal sidebar behavior
          "lg:w-16 xl:w-64",
          isCollapsed ? "lg:w-16" : "lg:w-16 xl:w-64",
          // Mobile visibility
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-3 sm:p-4 border-b border-border/50 min-h-[60px]">
            <div
              className={cn(
                "flex items-center space-x-3 transition-opacity duration-200",
                "lg:opacity-0 xl:opacity-100",
                isCollapsed ? "lg:opacity-0" : "lg:opacity-0 xl:opacity-100",
              )}
            >
              <div className="flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-primary/10">
                <Image
                  src="/mac-anthony-charity-logo.png"
                  alt="Mac Anthony Charity Foundation"
                  width={32}
                  height={32}
                  className="rounded-lg"
                  onError={(e) => {
                    e.currentTarget.style.display = "none"
                  }}
                />
              </div>
              <div>
                <div className="text-sm font-bold">MACF</div>
                <div className="text-xs text-muted-foreground">Admin</div>
              </div>
            </div>

            <Button variant="ghost" size="sm" onClick={toggleSidebar} className="hidden lg:flex h-8 w-8 p-0">
              {isCollapsed ? <Menu className="h-4 w-4" /> : <X className="h-4 w-4" />}
            </Button>
          </div>

          <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                onClick={handleNavClick}
                className={cn(
                  "flex items-center space-x-3 px-3 py-2.5 sm:py-2 rounded-lg text-sm font-medium transition-colors",
                  pathname === item.href
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted",
                  // Desktop collapsed state
                  "lg:justify-start xl:justify-start",
                  isCollapsed ? "lg:justify-center xl:justify-start" : "lg:justify-center xl:justify-start",
                )}
                title={isCollapsed ? item.name : undefined}
              >
                <item.icon className="h-4 w-4 flex-shrink-0" />
                <span
                  className={cn(
                    "transition-opacity duration-200",
                    // Always show on mobile, responsive on desktop
                    "lg:opacity-0 xl:opacity-100",
                    isCollapsed ? "lg:opacity-0" : "lg:opacity-0 xl:opacity-100",
                  )}
                >
                  {item.name}
                </span>
              </Link>
            ))}
          </nav>

          <div className="p-2 border-t border-border/50">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className={cn(
                    "w-full h-10 sm:h-auto",
                    "lg:justify-center xl:justify-between",
                    isCollapsed ? "lg:justify-center xl:justify-between" : "lg:justify-center xl:justify-between",
                  )}
                >
                  <div className="flex items-center space-x-2">
                    <Avatar className="h-6 w-6">
                      <AvatarFallback className="text-xs">A</AvatarFallback>
                    </Avatar>
                    <span
                      className={cn(
                        "text-sm transition-opacity duration-200",
                        "lg:opacity-0 xl:opacity-100",
                        isCollapsed ? "lg:opacity-0" : "lg:opacity-0 xl:opacity-100",
                      )}
                    >
                      Admin
                    </span>
                  </div>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 transition-opacity duration-200",
                      "lg:opacity-0 xl:opacity-100",
                      isCollapsed ? "lg:opacity-0" : "lg:opacity-0 xl:opacity-100",
                    )}
                  />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuItem asChild>
                  <Link href="/dashboard" onClick={handleNavClick}>
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    User Dashboard
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/" onClick={handleNavClick}>
                    <Heart className="mr-2 h-4 w-4" />
                    View Site
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </>
  )
}
