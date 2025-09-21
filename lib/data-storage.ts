export interface BlogPost {
  id: string
  title: string
  slug: string
  content: string
  excerpt: string
  status: "draft" | "published"
  featured_image_url?: string
  author_id: string
  created_at: string
  updated_at: string
}

export interface Event {
  id: string
  title: string
  description: string
  event_date: string
  time?: string
  location: string
  category: string
  status: "draft" | "published"
  image_url?: string
  max_participants?: number
  created_at: string
  updated_at: string
}

export interface Project {
  id: string
  title: string
  description: string
  location: string
  category: string
  status: "active" | "completed" | "paused"
  goal_amount: number
  raised_amount: number
  image_url?: string
  created_at: string
  updated_at: string
}

export interface GalleryImage {
  id: string
  title: string
  description: string
  image_url: string
  alt_text: string
  category: string
  is_featured: boolean
  created_at: string
  updated_at: string
}

export interface EventRegistration {
  id: string
  event_id: string
  full_name: string
  email: string
  phone: string
  message?: string
  status: "pending" | "confirmed" | "cancelled"
  created_at: string
  updated_at: string
}

export interface PaymentGateway {
  id: string
  name: string
  display_name: string
  description: string
  logo_url?: string
  is_active: boolean
  supported_methods: string[]
  fees: {
    percentage: number
    fixed_fee: number
  }
  api_keys: {
    public_key?: string
    secret_key?: string
    merchant_id?: string
  }
  created_at: string
  updated_at: string
}

export interface CarouselSlide {
  id: string
  title: string
  subtitle: string
  description: string
  image_url: string
  cta_text: string
  cta_link: string
  order: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface TawkToSettings {
  property_id: string
  is_enabled: boolean
  widget_position: "bottom-right" | "bottom-left"
  widget_color: string
  offline_message: string
  created_at: string
  updated_at: string
}

export interface VolunteerApplication {
  id: string
  full_name: string
  email: string
  phone: string
  skills: string
  availability: string
  interests: string
  experience: string
  motivation: string
  status: "pending" | "approved" | "rejected"
  created_at: string
  updated_at: string
}

export interface Donation {
  id: string
  donor_name: string
  email: string
  phone?: string
  amount: number
  payment_method: string
  payment_gateway: string
  status: "pending" | "completed" | "failed"
  created_at: string
  updated_at: string
}

export interface ContactSubmission {
  id: string
  firstName: string
  lastName: string
  email: string
  phone?: string
  subject: string
  message: string
  status: "new" | "read" | "archived"
  adminEmail: string
  submittedAt: string
  created_at: string
  updated_at: string
}

export interface AdminSettings {
  id: string
  site_name: string
  site_url: string
  site_description: string
  contact_email: string
  contact_phone: string
  email_notifications: boolean
  newsletter_system: boolean
  from_email: string
  from_name: string
  user_registration: boolean
  email_verification: boolean
  admin_approval: boolean
  session_timeout: number
  created_at: string
  updated_at: string
}

export interface Notification {
  id: string
  user_email: string
  type: "volunteer_approved" | "volunteer_rejected" | "event_registration" | "general"
  title: string
  message: string
  status: "read" | "unread"
  created_at: string
  updated_at: string
}

export interface ProjectSupporter {
  id: string
  project_id: string
  supporter_name: string
  supporter_email: string
  supporter_phone?: string
  support_amount?: number
  support_type: "financial" | "volunteer" | "resource" | "advocacy"
  message?: string
  status: "active" | "inactive"
  created_at: string
  updated_at: string
}

class DataStorage {
  private getStorageKey(type: string): string {
    return `mac_anthony_${type}`
  }

  private getData<T>(type: string): T[] {
    if (typeof window === "undefined") return []
    const data = localStorage.getItem(this.getStorageKey(type))
    return data ? JSON.parse(data) : []
  }

  private setData<T>(type: string, data: T[]): void {
    if (typeof window === "undefined") return
    localStorage.setItem(this.getStorageKey(type), JSON.stringify(data))
  }

  // Blog Posts
  getBlogPosts(): BlogPost[] {
    return this.getData<BlogPost>("blog_posts")
  }

  saveBlogPost(post: Omit<BlogPost, "id" | "created_at" | "updated_at">): BlogPost {
    const posts = this.getBlogPosts()
    const newPost: BlogPost = {
      ...post,
      id: Date.now().toString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    posts.push(newPost)
    this.setData("blog_posts", posts)
    return newPost
  }

  updateBlogPost(id: string, updates: Partial<BlogPost>): BlogPost | null {
    const posts = this.getBlogPosts()
    const index = posts.findIndex((p) => p.id === id)
    if (index === -1) return null

    posts[index] = { ...posts[index], ...updates, updated_at: new Date().toISOString() }
    this.setData("blog_posts", posts)
    return posts[index]
  }

  deleteBlogPost(id: string): boolean {
    const posts = this.getBlogPosts()
    const filteredPosts = posts.filter((p) => p.id !== id)
    if (filteredPosts.length !== posts.length) {
      this.setData("blog_posts", filteredPosts)

      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("localStorageChange", {
            detail: { key: "blog_posts", action: "delete" },
          }),
        )
      }

      return true
    }
    return false
  }

  // Events
  getEvents(): Event[] {
    return this.getData<Event>("events")
  }

  saveEvent(event: Omit<Event, "id" | "created_at" | "updated_at">): Event {
    const events = this.getEvents()
    const newEvent: Event = {
      ...event,
      id: Date.now().toString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    events.push(newEvent)
    this.setData("events", events)
    return newEvent
  }

  getEventRegistrations(): EventRegistration[] {
    return this.getData<EventRegistration>("event_registrations")
  }

  saveEventRegistration(registration: Omit<EventRegistration, "id" | "created_at" | "updated_at">): EventRegistration {
    const registrations = this.getEventRegistrations()
    const newRegistration: EventRegistration = {
      ...registration,
      id: Date.now().toString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    registrations.push(newRegistration)
    this.setData("event_registrations", registrations)
    return newRegistration
  }

  getEventRegistrationCount(eventId: string): number {
    const registrations = this.getEventRegistrations()
    return registrations.filter((reg) => reg.event_id === eventId && reg.status !== "cancelled").length
  }

  // Projects
  getProjects(): Project[] {
    return this.getData<Project>("projects")
  }

  saveProject(project: Omit<Project, "id" | "created_at" | "updated_at">): Project {
    const projects = this.getProjects()
    const newProject: Project = {
      ...project,
      id: Date.now().toString(),
      raised_amount: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    projects.push(newProject)
    this.setData("projects", projects)
    return newProject
  }
  deleteProject(id: string): boolean {
  const projects = this.getProjects()
  const filteredProjects = projects.filter((p) => p.id !== id)
  if (filteredProjects.length !== projects.length) {
    this.setData("projects", filteredProjects)

    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("localStorageChange", {
          detail: { key: "projects", action: "delete" },
        }),
      )
    }

    return true
  }
  return false
}


  // Gallery Images
  getGalleryImages(): GalleryImage[] {
    return this.getData<GalleryImage>("gallery_images")
  }

  saveGalleryImage(image: Omit<GalleryImage, "id" | "created_at" | "updated_at">): GalleryImage {
    const images = this.getGalleryImages()
    const newImage: GalleryImage = {
      ...image,
      id: Date.now().toString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    images.push(newImage)
    this.setData("gallery_images", images)
    return newImage
  }

  deleteGalleryImage(id: string): boolean {
    const images = this.getGalleryImages()
    const filteredImages = images.filter((img) => img.id !== id)
    if (filteredImages.length !== images.length) {
      this.setData("gallery_images", filteredImages)
      return true
    }
    return false
  }

  // Payment Gateways
  getPaymentGateways(): PaymentGateway[] {
    const existingGateways = this.getData<PaymentGateway>("payment_gateways")

    if (existingGateways.length === 0) {
      const defaultGateways: PaymentGateway[] = [
        {
          id: "paystack",
          name: "paystack",
          display_name: "Paystack",
          description: "Secure online payments for African businesses",
          logo_url: "https://paystack.com/assets/img/logo/paystack-icon-blue.png",
          is_active: true,
          supported_methods: ["cards", "bank_transfer", "ussd", "mobile_money"],
          fees: { percentage: 1.5, fixed_fee: 0 },
          api_keys: {},
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        {
          id: "flutterwave",
          name: "flutterwave",
          display_name: "Flutterwave",
          description: "Payment infrastructure for global merchants",
          logo_url: "https://flutterwave.com/images/logo/logo-mark/full.svg",
          is_active: true,
          supported_methods: ["cards", "bank_transfer", "ussd", "mobile_money"],
          fees: { percentage: 1.4, fixed_fee: 0 },
          api_keys: {},
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        {
          id: "opay",
          name: "opay",
          display_name: "OPay",
          description: "Mobile payment platform with wallet and card support",
          logo_url: "/opay-logo.png",
          is_active: true,
          supported_methods: ["mobile_money", "cards", "bank_transfer", "ussd"],
          fees: { percentage: 1.0, fixed_fee: 0 },
          api_keys: {},
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ]

      this.setData("payment_gateways", defaultGateways)
      return defaultGateways
    }

    return existingGateways
  }

  savePaymentGateway(gateway: Omit<PaymentGateway, "id" | "created_at" | "updated_at">): PaymentGateway {
    const gateways = this.getPaymentGateways()
    const newGateway: PaymentGateway = {
      ...gateway,
      id: Date.now().toString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    gateways.push(newGateway)
    this.setData("payment_gateways", gateways)
    return newGateway
  }

  updatePaymentGateway(id: string, updates: Partial<PaymentGateway>): PaymentGateway | null {
    const gateways = this.getPaymentGateways()
    const index = gateways.findIndex((g) => g.id === id)
    if (index === -1) return null

    gateways[index] = { ...gateways[index], ...updates, updated_at: new Date().toISOString() }
    this.setData("payment_gateways", gateways)
    return gateways[index]
  }

  deletePaymentGateway(id: string): boolean {
    const gateways = this.getPaymentGateways()
    const filteredGateways = gateways.filter((g) => g.id !== id)
    if (filteredGateways.length !== gateways.length) {
      this.setData("payment_gateways", filteredGateways)
      return true
    }
    return false
  }

  getActivePaymentGateways(): PaymentGateway[] {
    return this.getPaymentGateways().filter((gateway) => gateway.is_active)
  }

  // Carousel Slides
  getCarouselSlides(): CarouselSlide[] {
    return this.getData<CarouselSlide>("carousel_slides")
  }

  saveCarouselSlide(slide: Omit<CarouselSlide, "id" | "created_at" | "updated_at">): CarouselSlide {
    const slides = this.getCarouselSlides()
    const newSlide: CarouselSlide = {
      ...slide,
      id: Date.now().toString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    slides.push(newSlide)
    this.setData("carousel_slides", slides)

    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("localStorageChange", {
          detail: { key: "carousel_slides", action: "create" },
        }),
      )
    }

    return newSlide
  }

  updateCarouselSlide(id: string, updates: Partial<CarouselSlide>): CarouselSlide | null {
    const slides = this.getCarouselSlides()
    const index = slides.findIndex((s) => s.id === id)
    if (index === -1) return null

    slides[index] = { ...slides[index], ...updates, updated_at: new Date().toISOString() }
    this.setData("carousel_slides", slides)

    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("localStorageChange", {
          detail: { key: "carousel_slides", action: "update" },
        }),
      )
    }

    return slides[index]
  }

  deleteCarouselSlide(id: string): boolean {
    const slides = this.getCarouselSlides()
    const filteredSlides = slides.filter((s) => s.id !== id)
    if (filteredSlides.length !== slides.length) {
      this.setData("carousel_slides", filteredSlides)
      return true
    }
    return false
  }

  getActiveCarouselSlides(): CarouselSlide[] {
    return this.getCarouselSlides()
      .filter((slide) => slide.is_active)
      .sort((a, b) => a.order - b.order)
  }

  // Tawk To Settings
  getTawkToSettings(): TawkToSettings | null {
    if (typeof window === "undefined") return null
    const data = localStorage.getItem(this.getStorageKey("tawk_settings"))
    return data ? JSON.parse(data) : null
  }

  saveTawkToSettings(settings: Omit<TawkToSettings, "created_at" | "updated_at">): TawkToSettings {
    const existingSettings = this.getTawkToSettings()
    const newSettings: TawkToSettings = {
      ...settings,
      created_at: existingSettings?.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    if (typeof window !== "undefined") {
      localStorage.setItem(this.getStorageKey("tawk_settings"), JSON.stringify(newSettings))
      window.dispatchEvent(
        new CustomEvent("localStorageChange", {
          detail: { key: "tawk_settings", action: existingSettings ? "update" : "create" },
        }),
      )
    }

    return newSettings
  }

  // Volunteer Applications
  getVolunteerApplications(): VolunteerApplication[] {
    return this.getData<VolunteerApplication>("volunteer_applications")
  }

  saveVolunteerApplication(
    application: Omit<VolunteerApplication, "id" | "created_at" | "updated_at">,
  ): VolunteerApplication {
    const applications = this.getVolunteerApplications()
    const newApplication: VolunteerApplication = {
      ...application,
      id: Date.now().toString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    applications.push(newApplication)
    this.setData("volunteer_applications", applications)

    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("localStorageChange", {
          detail: { key: "volunteer_applications", action: "create" },
        }),
      )
    }

    return newApplication
  }

  updateVolunteerApplication(id: string, updates: Partial<VolunteerApplication>): VolunteerApplication | null {
    const applications = this.getVolunteerApplications()
    const index = applications.findIndex((a) => a.id === id)
    if (index === -1) return null

    applications[index] = { ...applications[index], ...updates, updated_at: new Date().toISOString() }
    this.setData("volunteer_applications", applications)

    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("localStorageChange", {
          detail: { key: "volunteer_applications", action: "update" },
        }),
      )
    }

    return applications[index]
  }

  // Donations
  getDonations(): Donation[] {
    return this.getData<Donation>("donations")
  }

  saveDonation(donation: Omit<Donation, "id" | "created_at" | "updated_at">): Donation {
    const donations = this.getDonations()
    const newDonation: Donation = {
      ...donation,
      id: Date.now().toString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    donations.push(newDonation)
    this.setData("donations", donations)

    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("localStorageChange", {
          detail: { key: "donations", action: "create" },
        }),
      )
    }

    return newDonation
  }

  getContactSubmissions(): ContactSubmission[] {
    return this.getData<ContactSubmission>("contact_submissions")
  }

  saveContactSubmission(submission: Omit<ContactSubmission, "id" | "created_at" | "updated_at">): ContactSubmission {
    const submissions = this.getContactSubmissions()
    const newSubmission: ContactSubmission = {
      ...submission,
      id: Date.now().toString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    submissions.push(newSubmission)
    this.setData("contact_submissions", submissions)

    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("localStorageChange", {
          detail: { key: "contact_submissions", action: "create" },
        }),
      )
    }

    return newSubmission
  }

  updateContactSubmission(id: string, updates: Partial<ContactSubmission>): ContactSubmission | null {
    const submissions = this.getContactSubmissions()
    const index = submissions.findIndex((s) => s.id === id)
    if (index === -1) return null

    submissions[index] = { ...submissions[index], ...updates, updated_at: new Date().toISOString() }
    this.setData("contact_submissions", submissions)

    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("localStorageChange", {
          detail: { key: "contact_submissions", action: "update" },
        }),
      )
    }

    return submissions[index]
  }

  // Admin Settings
  getAdminSettings(): AdminSettings | null {
    if (typeof window === "undefined") return null
    const data = localStorage.getItem(this.getStorageKey("admin_settings"))
    return data ? JSON.parse(data) : null
  }

  saveAdminSettings(settings: Omit<AdminSettings, "id" | "created_at" | "updated_at">): AdminSettings {
    const existingSettings = this.getAdminSettings()
    const newSettings: AdminSettings = {
      ...settings,
      id: existingSettings?.id || Date.now().toString(),
      created_at: existingSettings?.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    if (typeof window !== "undefined") {
      localStorage.setItem(this.getStorageKey("admin_settings"), JSON.stringify(newSettings))
      window.dispatchEvent(
        new CustomEvent("localStorageChange", {
          detail: { key: "admin_settings", action: existingSettings ? "update" : "create" },
        }),
      )
    }

    return newSettings
  }

  // Notifications
  getNotifications(): Notification[] {
    return this.getData<Notification>("notifications")
  }

  saveNotification(notification: Omit<Notification, "id" | "created_at" | "updated_at">): Notification {
    const notifications = this.getNotifications()
    const newNotification: Notification = {
      ...notification,
      id: Date.now().toString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    notifications.push(newNotification)
    this.setData("notifications", notifications)

    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("localStorageChange", {
          detail: { key: "notifications", action: "create" },
        }),
      )
    }

    return newNotification
  }

  updateNotification(id: string, updates: Partial<Notification>): Notification | null {
    const notifications = this.getNotifications()
    const index = notifications.findIndex((n) => n.id === id)
    if (index === -1) return null

    notifications[index] = { ...notifications[index], ...updates, updated_at: new Date().toISOString() }
    this.setData("notifications", notifications)

    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("localStorageChange", {
          detail: { key: "notifications", action: "update" },
        }),
      )
    }

    return notifications[index]
  }

  getUserNotifications(userEmail: string): Notification[] {
    return this.getNotifications().filter((notification) => notification.user_email === userEmail)
  }

  markNotificationAsRead(id: string): boolean {
    const notification = this.updateNotification(id, { status: "read" })
    return notification !== null
  }

  getProjectSupporters(): ProjectSupporter[] {
    return this.getData<ProjectSupporter>("project_supporters")
  }

  saveProjectSupporter(supporter: Omit<ProjectSupporter, "id" | "created_at" | "updated_at">): ProjectSupporter {
    const supporters = this.getProjectSupporters()
    const newSupporter: ProjectSupporter = {
      ...supporter,
      id: Date.now().toString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    supporters.push(newSupporter)
    this.setData("project_supporters", supporters)

    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("localStorageChange", {
          detail: { key: "project_supporters", action: "create" },
        }),
      )
    }

    return newSupporter
  }

  getProjectSupportersByProject(projectId: string): ProjectSupporter[] {
    return this.getProjectSupporters().filter((supporter) => supporter.project_id === projectId)
  }

  updateProjectSupporter(id: string, updates: Partial<ProjectSupporter>): ProjectSupporter | null {
    const supporters = this.getProjectSupporters()
    const index = supporters.findIndex((s) => s.id === id)
    if (index === -1) return null

    supporters[index] = { ...supporters[index], ...updates, updated_at: new Date().toISOString() }
    this.setData("project_supporters", supporters)

    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("localStorageChange", {
          detail: { key: "project_supporters", action: "update" },
        }),
      )
    }

    return supporters[index]
  }
}

export const dataStorage = new DataStorage()

export const saveBlogPost = (post: BlogPost) => {
  const posts = dataStorage.getBlogPosts()
  const existingIndex = posts.findIndex((p) => p.id === post.id)

  if (existingIndex >= 0) {
    // Update existing post
    posts[existingIndex] = { ...post, updated_at: new Date().toISOString() }
  } else {
    // Add new post
    posts.push(post)
  }

  if (typeof window !== "undefined") {
    localStorage.setItem("mac_anthony_blog_posts", JSON.stringify(posts))
    window.dispatchEvent(
      new CustomEvent("localStorageChange", {
        detail: { key: "blog_posts", action: existingIndex >= 0 ? "update" : "create" },
      }),
    )
  }
}

export const saveEvent = (event: Event) => {
  const events = dataStorage.getEvents()
  const existingIndex = events.findIndex((e) => e.id === event.id)

  if (existingIndex >= 0) {
    events[existingIndex] = { ...event, updated_at: new Date().toISOString() }
  } else {
    const newEvent = { ...event, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }
    events.push(newEvent)
  }

  if (typeof window !== "undefined") {
    localStorage.setItem("mac_anthony_events", JSON.stringify(events))
    window.dispatchEvent(
      new CustomEvent("localStorageChange", {
        detail: { key: "events", action: existingIndex >= 0 ? "update" : "create" },
      }),
    )
  }
}

export const saveEventRegistration = (registration: EventRegistration) => {
  return dataStorage.saveEventRegistration(registration)
}

export const getEventRegistrations = () => dataStorage.getEventRegistrations()

export const getEventRegistrationCount = (eventId: string) => dataStorage.getEventRegistrationCount(eventId)

export const saveProject = (project: Project) => {
  const projects = dataStorage.getProjects()
  const existingIndex = projects.findIndex((p) => p.id === project.id)

  if (existingIndex >= 0) {
    // Update existing project
    projects[existingIndex] = { ...project, updated_at: new Date().toISOString() }
  } else {
    // Add new project
    projects.push(project)
  }

  if (typeof window !== "undefined") {
    localStorage.setItem("mac_anthony_projects", JSON.stringify(projects))
    window.dispatchEvent(
      new CustomEvent("localStorageChange", {
        detail: { key: "projects", action: existingIndex >= 0 ? "update" : "create" },
      }),
    )
  }
}

export const getBlogPosts = () => dataStorage.getBlogPosts()
export const getEvents = () => dataStorage.getEvents()
export const getProjects = () => dataStorage.getProjects()
export const getGalleryImages = () => dataStorage.getGalleryImages()

export const saveGalleryImage = (image: any) => {
  const images = dataStorage.getGalleryImages()
  const existingIndex = images.findIndex((i) => i.id === image.id)

  if (existingIndex >= 0) {
    // Update existing image
    images[existingIndex] = { ...image, updated_at: new Date().toISOString() }
  } else {
    // Add new image
    images.push(image)
  }

  if (typeof window !== "undefined") {
    localStorage.setItem("mac_anthony_gallery_images", JSON.stringify(images))
    window.dispatchEvent(
      new CustomEvent("localStorageChange", {
        detail: { key: "gallery_images", action: existingIndex >= 0 ? "update" : "create" },
      }),
    )
  }
}

export const deleteGalleryImage = (id: string) => {
  const result = dataStorage.deleteGalleryImage(id)
  if (result && typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("localStorageChange", {
        detail: { key: "gallery_images", action: "delete" },
      }),
    )
  }
  return result
}
export const deleteProject = (id: string) => {
  const result = dataStorage.deleteProject(id)
  if (result && typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("localStorageChange", {
        detail: { key: "projects", action: "delete" },
      }),
    )
  }
  return result
}

export const getProjectById = (id: string) => {
  const projects = dataStorage.getProjects()
  return projects.find((p) => p.id === id)
}



export const savePaymentGateway = (gateway: PaymentGateway) => {
  const gateways = dataStorage.getPaymentGateways()
  const existingIndex = gateways.findIndex((g) => g.id === gateway.id)

  if (existingIndex >= 0) {
    gateways[existingIndex] = { ...gateway, updated_at: new Date().toISOString() }
  } else {
    gateways.push(gateway)
  }

  if (typeof window !== "undefined") {
    localStorage.setItem("mac_anthony_payment_gateways", JSON.stringify(gateways))
    window.dispatchEvent(
      new CustomEvent("localStorageChange", {
        detail: { key: "payment_gateways", action: existingIndex >= 0 ? "update" : "create" },
      }),
    )
  }
}

export const getPaymentGateways = () => dataStorage.getPaymentGateways()
export const getActivePaymentGateways = () => dataStorage.getActivePaymentGateways()
export const deletePaymentGateway = (id: string) => {
  const result = dataStorage.deletePaymentGateway(id)
  if (result && typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("localStorageChange", {
        detail: { key: "payment_gateways", action: "delete" },
      }),
    )
  }
  return result
}

export const saveCarouselSlide = (slide: CarouselSlide) => {
  const slides = dataStorage.getCarouselSlides()
  const existingIndex = slides.findIndex((s) => s.id === slide.id)

  if (existingIndex >= 0) {
    slides[existingIndex] = { ...slide, updated_at: new Date().toISOString() }
  } else {
    slides.push(slide)
  }

  if (typeof window !== "undefined") {
    localStorage.setItem("mac_anthony_carousel_slides", JSON.stringify(slides))
    window.dispatchEvent(
      new CustomEvent("localStorageChange", {
        detail: { key: "carousel_slides", action: existingIndex >= 0 ? "update" : "create" },
      }),
    )
  }
}

export const getCarouselSlides = () => dataStorage.getCarouselSlides()
export const getActiveCarouselSlides = () => dataStorage.getActiveCarouselSlides()
export const deleteCarouselSlide = (id: string) => {
  const result = dataStorage.deleteCarouselSlide(id)
  if (result && typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("localStorageChange", {
        detail: { key: "carousel_slides", action: "delete" },
      }),
    )
  }
  return result
}

export const getTawkToSettings = () => dataStorage.getTawkToSettings()
export const saveTawkToSettings = (settings: Omit<TawkToSettings, "created_at" | "updated_at">) =>
  dataStorage.saveTawkToSettings(settings)

export const getVolunteerApplications = () => dataStorage.getVolunteerApplications()
export const saveVolunteerApplication = (application: Omit<VolunteerApplication, "id" | "created_at" | "updated_at">) =>
  dataStorage.saveVolunteerApplication(application)
export const updateVolunteerApplication = (id: string, updates: Partial<VolunteerApplication>) =>
  dataStorage.updateVolunteerApplication(id, updates)

export const getDonations = () => dataStorage.getDonations()
export const saveDonation = (donation: Omit<Donation, "id" | "created_at" | "updated_at">) =>
  dataStorage.saveDonation(donation)

export const getContactSubmissions = () => dataStorage.getContactSubmissions()
export const saveContactSubmission = (submission: Omit<ContactSubmission, "id" | "created_at" | "updated_at">) =>
  dataStorage.saveContactSubmission(submission)
export const updateContactSubmission = (id: string, updates: Partial<ContactSubmission>) =>
  dataStorage.updateContactSubmission(id, updates)

export const getAdminSettings = () => dataStorage.getAdminSettings()
export const saveAdminSettings = (settings: Omit<AdminSettings, "id" | "created_at" | "updated_at">) =>
  dataStorage.saveAdminSettings(settings)

export const getNotifications = () => dataStorage.getNotifications()
export const saveNotification = (notification: Omit<Notification, "id" | "created_at" | "updated_at">) =>
  dataStorage.saveNotification(notification)
export const updateNotification = (id: string, updates: Partial<Notification>) =>
  dataStorage.updateNotification(id, updates)
export const getUserNotifications = (userEmail: string) => dataStorage.getUserNotifications(userEmail)
export const markNotificationAsRead = (id: string) => dataStorage.markNotificationAsRead(id)

export const deleteBlogPost = (id: string) => {
  const result = dataStorage.deleteBlogPost(id)
  if (result && typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("localStorageChange", {
        detail: { key: "blog_posts", action: "delete" },
      }),
    )
  }
  return result
}

export const getProjectSupporters = () => dataStorage.getProjectSupporters()
export const saveProjectSupporter = (supporter: Omit<ProjectSupporter, "id" | "created_at" | "updated_at">) =>
  dataStorage.saveProjectSupporter(supporter)
export const getProjectSupportersByProject = (projectId: string) => dataStorage.getProjectSupportersByProject(projectId)
export const updateProjectSupporter = (id: string, updates: Partial<ProjectSupporter>) =>
  dataStorage.updateProjectSupporter(id, updates)
