export interface NavigationItem {
  id: string
  name: string
  href: string
  order: number
  visible: boolean
}

export interface SiteSettings {
  organizationName: string
  logo: string
  primaryColor: string
  navigationItems: NavigationItem[]
}

const defaultNavigationItems: NavigationItem[] = [
  { id: "home", name: "Home", href: "/", order: 1, visible: true },
  { id: "about", name: "About", href: "/about", order: 2, visible: true },
  { id: "projects", name: "Projects", href: "/projects", order: 3, visible: true },
  { id: "events", name: "Events", href: "/events", order: 4, visible: true },
  { id: "blog", name: "Blog", href: "/blog", order: 5, visible: true },
  { id: "gallery", name: "Gallery", href: "/gallery", order: 6, visible: true },
  { id: "volunteer", name: "Volunteer", href: "/volunteer", order: 7, visible: true },
  { id: "contact", name: "Contact", href: "/contact", order: 8, visible: true },
]

const defaultSiteSettings: SiteSettings = {
  organizationName: "Mac Anthony Charity Foundation",
  logo: "heart",
  primaryColor: "#0ea5e9",
  navigationItems: defaultNavigationItems,
}

export const getSiteSettings = (): SiteSettings => {
  if (typeof window === "undefined") return defaultSiteSettings

  const stored = localStorage.getItem("site-settings")
  if (stored) {
    return JSON.parse(stored)
  }
  return defaultSiteSettings
}

export const saveSiteSettings = (settings: SiteSettings): void => {
  if (typeof window === "undefined") return
  localStorage.setItem("site-settings", JSON.stringify(settings))
}

export const getNavigationItems = (): NavigationItem[] => {
  const settings = getSiteSettings()
  return settings.navigationItems.filter((item) => item.visible).sort((a, b) => a.order - b.order)
}

export const updateNavigationItem = (id: string, updates: Partial<NavigationItem>): void => {
  const settings = getSiteSettings()
  const itemIndex = settings.navigationItems.findIndex((item) => item.id === id)

  if (itemIndex !== -1) {
    settings.navigationItems[itemIndex] = { ...settings.navigationItems[itemIndex], ...updates }
    saveSiteSettings(settings)
  }
}

export const addNavigationItem = (item: Omit<NavigationItem, "id">): void => {
  const settings = getSiteSettings()
  const newItem: NavigationItem = {
    ...item,
    id: `nav-${Date.now()}`,
  }
  settings.navigationItems.push(newItem)
  saveSiteSettings(settings)
}

export const deleteNavigationItem = (id: string): void => {
  const settings = getSiteSettings()
  settings.navigationItems = settings.navigationItems.filter((item) => item.id !== id)
  saveSiteSettings(settings)
}
