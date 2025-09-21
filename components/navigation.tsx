"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Sun, Moon, User, Settings, LogOut, Shield, Menu, X } from "lucide-react"
import { useTheme } from "@/components/theme-provider"
import { cn } from "@/lib/utils"
import { getSiteSettings, getNavigationItems, type NavigationItem, type SiteSettings } from "@/lib/navigation-storage"

export function Navigation() {
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [navigation, setNavigation] = useState<NavigationItem[]>([])
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const { theme, setTheme } = useTheme()

  useEffect(() => {
    const checkAuthState = () => {
      const demoUser = localStorage.getItem("demo-user")
      if (demoUser) {
        const userData = JSON.parse(demoUser)
        setUser(userData)
        setProfile({
          full_name: userData.full_name || "User",
          role: userData.role || "user",
          email: userData.email,
        })
      } else {
        setUser(null)
        setProfile(null)
      }
    }

    // Check immediately
    checkAuthState()

    const loadNavigationSettings = () => {
      const settings = getSiteSettings()
      const navItems = getNavigationItems()
      setSiteSettings(settings)
      setNavigation(navItems)
    }

    loadNavigationSettings()

    const handleStorageChange = () => {
      loadNavigationSettings()
      checkAuthState() // Also check auth state on storage changes
    }

    const authCheckInterval = setInterval(checkAuthState, 1000)

    window.addEventListener("storage", handleStorageChange)
    return () => {
      window.removeEventListener("storage", handleStorageChange)
      clearInterval(authCheckInterval)
    }
  }, [])

  const handleSignOut = async () => {
    localStorage.removeItem("demo-user")
    setUser(null)
    setProfile(null)
    router.push("/")
  }

  const getUserInitials = () => {
    if (profile?.full_name) {
      return profile.full_name
        .split(" ")
        .map((name: string) => name[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    }
    if (user?.email) {
      return user.email[0].toUpperCase()
    }
    return "U"
  }

  const isAdmin = user?.email === "admin@macanthonycharityfoundation.org"

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-6">
        <Link href="/" className="flex items-center space-x-3">
          <div className="flex h-12 w-12 items-center justify-center">
            <img
              src="/mac-anthony-charity-logo.png"
              alt="Mac Anthony Charity Foundation Logo"
              className="h-12 w-12 object-contain"
            />
          </div>
          <span className="text-lg sm:text-xl font-bold text-foreground">
            {siteSettings?.organizationName || "Mac Anthony Charity Foundation"}
          </span>
        </Link>

        <div className="hidden md:flex items-center space-x-8">
          {navigation.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className={cn(
                "text-sm font-medium transition-all duration-200 hover:text-primary hover:scale-105 px-2 py-1 rounded-md",
                pathname === item.href ? "text-primary" : "text-muted-foreground",
              )}
            >
              {item.name}
            </Link>
          ))}
        </div>

        <div className="hidden md:flex items-center space-x-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            className="h-9 w-9"
          >
            <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
          </Button>

          {user ? (
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm" className="bg-transparent">
                <Link href="/donate">Donate Now</Link>
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                    <Avatar className="h-9 w-9">
                      <AvatarFallback className="text-sm">{getUserInitials()}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <div className="flex items-center justify-start gap-2 p-2">
                    <div className="flex flex-col space-y-1 leading-none">
                      <p className="font-medium text-sm">{profile?.full_name || "User"}</p>
                      <p className="w-[200px] truncate text-xs text-muted-foreground">{user.email}</p>
                      {isAdmin && <p className="text-xs text-primary font-medium">Administrator</p>}
                    </div>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href={isAdmin ? "/admin" : "/dashboard"}>
                      <User className="mr-2 h-4 w-4" />
                      {isAdmin ? "Admin Dashboard" : "Dashboard"}
                    </Link>
                  </DropdownMenuItem>
                  {isAdmin && (
                    <DropdownMenuItem asChild>
                      <Link href="/admin">
                        <Shield className="mr-2 h-4 w-4" />
                        Admin Panel
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem asChild>
                    <Link href="/settings">
                      <Settings className="mr-2 h-4 w-4" />
                      Settings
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
          ) : (
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/auth/login">Sign In</Link>
              </Button>
              <Button size="sm" asChild>
                <Link href="/auth/sign-up">Sign Up</Link>
              </Button>
            </div>
          )}
        </div>

        <div className="flex md:hidden items-center space-x-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            className="h-9 w-9"
          >
            <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="h-9 w-9"
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            <span className="sr-only">Toggle menu</span>
          </Button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-border bg-background/95 backdrop-blur">
          <div className="container px-6 py-4 space-y-4 max-h-[calc(100vh-4rem)] overflow-y-auto">
            <div className="space-y-2">
              {navigation.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={cn(
                    "block px-3 py-2 text-base font-medium rounded-md transition-colors",
                    pathname === item.href
                      ? "text-primary"
                      : "text-muted-foreground hover:text-primary hover:bg-accent/50",
                  )}
                >
                  {item.name}
                </Link>
              ))}
            </div>

            <div className="pt-4 border-t border-border space-y-2">
              {user ? (
                <>
                  <div className="px-3 py-2">
                    <p className="font-medium text-sm">{profile?.full_name || "User"}</p>
                    <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                    {isAdmin && <p className="text-xs text-primary font-medium">Administrator</p>}
                  </div>
                  <Link
                    href={isAdmin ? "/admin" : "/dashboard"}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center px-3 py-2 text-base font-medium rounded-md text-muted-foreground hover:text-primary hover:bg-accent/50"
                  >
                    <User className="mr-3 h-4 w-4" />
                    {isAdmin ? "Admin Dashboard" : "Dashboard"}
                  </Link>
                  {isAdmin && (
                    <Link
                      href="/admin"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center px-3 py-2 text-base font-medium rounded-md text-muted-foreground hover:text-primary hover:bg-accent/50"
                    >
                      <Shield className="mr-3 h-4 w-4" />
                      Admin Panel
                    </Link>
                  )}
                  <Link href="/donate" onClick={() => setIsMobileMenuOpen(false)} className="block w-full">
                    <Button className="w-full justify-start" size="sm">
                      Donate Now
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      handleSignOut()
                      setIsMobileMenuOpen(false)
                    }}
                    className="w-full justify-start text-muted-foreground hover:text-primary"
                  >
                    <LogOut className="mr-3 h-4 w-4" />
                    Sign out
                  </Button>
                </>
              ) : (
                <div className="space-y-2">
                  <Link href="/auth/login" onClick={() => setIsMobileMenuOpen(false)} className="block w-full">
                    <Button variant="ghost" className="w-full justify-start">
                      Sign In
                    </Button>
                  </Link>
                  <Link href="/auth/sign-up" onClick={() => setIsMobileMenuOpen(false)} className="block w-full">
                    <Button className="w-full justify-start">Sign Up</Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}
