"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Checkbox } from "@/components/ui/checkbox"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Heart, CreditCard, Shield, Users, Droplets, GraduationCap, Home, Stethoscope, Lock } from "lucide-react"
import { getActivePaymentGateways, type PaymentGateway, saveProjectSupporter } from "@/lib/data-storage"
import { supabase } from "@/lib/supabase/client"


const predefinedAmounts = [5000, 10000, 25000, 50000, 100000, 250000]

const projects = [
  { id: "clean-water", title: "Clean Water Initiative", description: "Providing access to clean drinking water in rural communities", icon: Droplets, raised: 18000000, goal: 24000000, progress: 75 },
  { id: "education", title: "Education for All", description: "Building schools and providing educational resources", icon: GraduationCap, raised: 12800000, goal: 20000000, progress: 64 },
  { id: "housing", title: "Safe Housing Project", description: "Building safe and sustainable homes for families in need", icon: Home, raised: 11200000, goal: 30000000, progress: 37 },
  { id: "healthcare", title: "Healthcare Access", description: "Providing medical care and health services to underserved communities", icon: Stethoscope, raised: 7200000, goal: 16000000, progress: 45 },
]

export default function DonatePage() {
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null)
  const [customAmount, setCustomAmount] = useState("")
  const [selectedProject, setSelectedProject] = useState("general")
  const [donationType, setDonationType] = useState("one-time")
  const [isAnonymous, setIsAnonymous] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState("")
  const [paymentGateways, setPaymentGateways] = useState<PaymentGateway[]>([])
  const [donorInfo, setDonorInfo] = useState({ firstName: "", lastName: "", email: "", phone: "", message: "" })
  const [showSupportModal, setShowSupportModal] = useState(false)
  const [selectedSupportProject, setSelectedSupportProject] = useState<{ id: string; title: string } | null>(null)
  const [supporterInfo, setSupporterInfo] = useState({ name: "", email: "", phone: "", supportType: "financial" as const, amount: "", message: "" })

  useEffect(() => {
    const activeGateways = getActivePaymentGateways()
    setPaymentGateways(activeGateways)
    if (activeGateways.length > 0) setPaymentMethod(activeGateways[0].name)
  }, [])

  const getCurrentAmount = () => selectedAmount || parseFloat(customAmount) || 0
  const handleAmountSelect = (amount: number) => { setSelectedAmount(amount); setCustomAmount("") }
  const handleCustomAmountChange = (value: string) => { setCustomAmount(value); setSelectedAmount(null) }

  const loadScript = (src: string) => new Promise<void>((resolve, reject) => {
    const script = document.createElement("script")
    script.src = src
    script.onload = () => resolve()
    script.onerror = () => reject()
    document.body.appendChild(script)
  })

  const handleDonate = async () => {
    const amount = getCurrentAmount()
    if (amount <= 0) { alert("Please enter a valid donation amount"); return }

    const selectedGateway = paymentGateways.find((g) => g.name === paymentMethod)
    if (!selectedGateway) { alert("Please select a payment gateway"); return }

    const publicKey = selectedGateway.api_keys?.public_key?.trim()
    if (!publicKey) { alert(`The selected payment gateway (${selectedGateway.display_name}) does not have a valid public key. Please contact admin.`); return }

    const donationId = `DON_${Date.now()}`

    if (selectedGateway.name === "paystack") {
      await loadScript("https://js.paystack.co/v1/inline.js")
      const handler = (window as any).PaystackPop?.setup({
        key: publicKey,
        email: donorInfo.email,
        amount: amount * 100,
        currency: "NGN",
        metadata: { donor_name: `${donorInfo.firstName} ${donorInfo.lastName}`, project_id: selectedProject },
        callback: (response: any) => saveDonation(response.reference),
        onClose: () => alert("Transaction was not completed."),
      })
      handler.openIframe()
    } else if (selectedGateway.name === "flutterwave") {
      await loadScript("https://checkout.flutterwave.com/v3.js")
      ;(window as any).FlutterwaveCheckout({
        public_key: publicKey,
        tx_ref: donationId,
        amount,
        currency: "NGN",
        payment_options: "card, ussd, mobilemoney",
        customer: { email: donorInfo.email, name: `${donorInfo.firstName} ${donorInfo.lastName}`, phone_number: donorInfo.phone },
        customizations: { title: "Donation", description: `Donation to ${selectedProject}` },
        callback: (response: any) => { if (response.status === "successful") saveDonation(donationId, response.transaction_id) },
        onclose: () => console.log("Transaction closed"),
      })
    }
  }

  const saveDonation = async (transactionId: string) => {
  // ✅ ensure project_id is either UUID or null
  const isUuid = (val: string) =>
    /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(val);

  const donationData = {
  donor_name: isAnonymous ? "Anonymous" : `${donorInfo.firstName} ${donorInfo.lastName}`,
  donor_email: isAnonymous ? null : donorInfo.email,
  donor_phone: donorInfo.phone || null,
  amount: getCurrentAmount(),
  currency: "NGN",
  project_id: selectedProject && isUuid(selectedProject) ? selectedProject : null,
  payment_method: paymentMethod,
  payment_gateway: paymentMethod,
  transaction_id: transactionId, // ✅ use this for Paystack/Flutterwave ref
  status: "completed",
  is_anonymous: isAnonymous,
  message: donorInfo.message || null,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};


  try {
    const { data, error } = await supabase.from("donations").insert(donationData);


    if (error) {
      console.error("Supabase insert error (full):", error);
      alert("Donation saved locally but failed to save to database. Contact admin.");
      return;
    }

    window.dispatchEvent(new CustomEvent("donationsUpdated"));
    alert("Thank you for your donation!");
    window.location.href = `/donate/success?id=${transactionId}`;
  } catch (err) {
    console.error("Unexpected error saving donation:", err);
    alert("Something went wrong. Please try again.");
  }
};

  const handleSupportProject = (projectId: string, projectTitle: string) => { setSelectedSupportProject({ id: projectId, title: projectTitle }); setShowSupportModal(true) }

  const handleSubmitSupport = async () => {
    if (!selectedSupportProject || !supporterInfo.name || !supporterInfo.email) {
      alert("Please fill in all required fields")
      return
    }

    const supportData = {
      project_id: selectedSupportProject.id,
      supporter_name: supporterInfo.name,
      supporter_email: supporterInfo.email,
      supporter_phone: supporterInfo.phone,
      support_amount: supporterInfo.supportType === "financial" ? Number(supporterInfo.amount) || 0 : undefined,
      support_type: supporterInfo.supportType,
      message: supporterInfo.message,
      status: "active" as const,
    }

    saveProjectSupporter(supportData)
    setSupporterInfo({ name: "", email: "", phone: "", supportType: "financial", amount: "", message: "" })
    setShowSupportModal(false)
    setSelectedSupportProject(null)
    alert(`Thank you for supporting ${selectedSupportProject.title}! Your support has been recorded.`)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="py-20 lg:py-32">
        <div className="container px-4">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <Badge variant="secondary" className="text-sm">
              Make a Difference Today
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold text-balance">
              Your Donation
              <span className="text-primary"> Changes Lives</span>
            </h1>
            <p className="text-xl text-muted-foreground text-balance max-w-3xl mx-auto">
              Every contribution, no matter the size, helps us create lasting change in communities around Nigeria and
              beyond. Choose how you'd like to make an impact today.
            </p>
          </div>
        </div>
      </section>

      {/* Donation Form */}
      <section className="py-20">
        <div className="container px-4">
          <div className="max-w-4xl mx-auto">
            <Tabs defaultValue="donate" className="space-y-8">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="donate">Make a Donation</TabsTrigger>
                <TabsTrigger value="projects">Support a Project</TabsTrigger>
              </TabsList>

              <TabsContent value="donate" className="space-y-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Donation Form */}
                  <div className="lg:col-span-2 space-y-6">
                    <Card className="bg-card/50 backdrop-blur-sm border-border/50">
                      <CardHeader>
                        <CardTitle className="flex items-center space-x-2">
                          <Heart className="h-5 w-5 text-primary" />
                          <span>Donation Details</span>
                        </CardTitle>
                        <CardDescription>Choose your donation amount and frequency</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        {/* Donation Type */}
                        <div className="space-y-3">
                          <Label>Donation Type</Label>
                          <RadioGroup value={donationType} onValueChange={setDonationType}>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="one-time" id="one-time" />
                              <Label htmlFor="one-time">One-time donation</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="monthly" id="monthly" />
                              <Label htmlFor="monthly">Monthly recurring</Label>
                            </div>
                          </RadioGroup>
                        </div>

                        {/* Amount Selection */}
                        <div className="space-y-3">
                          <Label>Donation Amount (Nigerian Naira)</Label>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                            {predefinedAmounts.map((amount) => (
                              <Button
                                key={amount}
                                variant={selectedAmount === amount ? "default" : "outline"}
                                onClick={() => handleAmountSelect(amount)}
                                className="h-12 text-sm sm:text-base"
                              >
                                ₦{amount.toLocaleString()}
                              </Button>
                            ))}
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="custom-amount">Custom Amount</Label>
                            <div className="relative">
                              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                                ₦
                              </span>
                              <Input
                                id="custom-amount"
                                type="number"
                                placeholder="Enter amount"
                                value={customAmount}
                                onChange={(e) => handleCustomAmountChange(e.target.value)}
                                className="pl-8"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Project Selection */}
                        <div className="space-y-3">
                          <Label>Direct your donation</Label>
                          <Select value={selectedProject} onValueChange={setSelectedProject}>
                            <SelectTrigger>
                              <SelectValue placeholder="Choose where your donation goes" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="general">General Fund - Where needed most</SelectItem>
                              <SelectItem value="clean-water">Clean Water Initiative</SelectItem>
                              <SelectItem value="education">Education for All</SelectItem>
                              <SelectItem value="housing">Safe Housing Project</SelectItem>
                              <SelectItem value="healthcare">Healthcare Access</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        {/* Anonymous Option */}
                        <div className="flex items-center space-x-2">
                          <Checkbox id="anonymous" checked={isAnonymous} onCheckedChange={setIsAnonymous} />
                          <Label htmlFor="anonymous">Make this donation anonymous</Label>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Donor Information */}
                    <Card className="bg-card/50 backdrop-blur-sm border-border/50">
                      <CardHeader>
                        <CardTitle>Donor Information</CardTitle>
                        <CardDescription>
                          {isAnonymous ? "Optional information for receipt purposes" : "Your contact information"}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="firstName">First Name</Label>
                            <Input
                              id="firstName"
                              value={donorInfo.firstName}
                              onChange={(e) => setDonorInfo({ ...donorInfo, firstName: e.target.value })}
                              required={!isAnonymous}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="lastName">Last Name</Label>
                            <Input
                              id="lastName"
                              value={donorInfo.lastName}
                              onChange={(e) => setDonorInfo({ ...donorInfo, lastName: e.target.value })}
                              required={!isAnonymous}
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="email">Email</Label>
                          <Input
                            id="email"
                            type="email"
                            value={donorInfo.email}
                            onChange={(e) => setDonorInfo({ ...donorInfo, email: e.target.value })}
                            required
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="phone">Phone (Optional)</Label>
                          <Input
                            id="phone"
                            type="tel"
                            placeholder="+234 xxx xxx xxxx"
                            value={donorInfo.phone}
                            onChange={(e) => setDonorInfo({ ...donorInfo, phone: e.target.value })}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="message">Message (Optional)</Label>
                          <Textarea
                            id="message"
                            placeholder="Leave a message of support..."
                            value={donorInfo.message}
                            onChange={(e) => setDonorInfo({ ...donorInfo, message: e.target.value })}
                          />
                        </div>
                      </CardContent>
                    </Card>

                    {/* Payment Method */}
                    <Button
  onClick={handleDonate}
  className="w-full"
  size="lg"
  disabled={getCurrentAmount() <= 0 || paymentGateways.length === 0}
>
  <Heart className="mr-2 h-4 w-4" />
  Donate ₦{getCurrentAmount().toLocaleString()}
  {donationType === "monthly" && "/month"}
</Button>
                  </div>

                  {/* Sidebar */}
                  <div className="space-y-6">
                    {/* Impact Summary */}
                    <Card className="bg-card/50 backdrop-blur-sm border-border/50">
                      <CardHeader>
                        <CardTitle>Your Impact</CardTitle>
                        <CardDescription>See how your donation helps</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {getCurrentAmount() > 0 && (
                          <div className="space-y-3">
                            <div className="text-center">
                              <div className="text-3xl font-bold text-primary">
                                ₦{getCurrentAmount().toLocaleString()}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                {donationType === "monthly" ? "per month" : "one-time"}
                              </div>
                            </div>

                            <div className="space-y-2 text-sm">
                              <div className="flex justify-between">
                                <span>Clean water for:</span>
                                <span className="font-medium">{Math.floor(getCurrentAmount() / 10000)} people</span>
                              </div>
                              <div className="flex justify-between">
                                <span>School meals for:</span>
                                <span className="font-medium">{Math.floor(getCurrentAmount() / 2000)} children</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Medical treatments:</span>
                                <span className="font-medium">{Math.floor(getCurrentAmount() / 6000)} treatments</span>
                              </div>
                            </div>
                          </div>
                        )}

                        {getCurrentAmount() === 0 && (
                          <div className="text-center text-muted-foreground">
                            <Heart className="h-12 w-12 mx-auto mb-2 opacity-50" />
                            <p>Select an amount to see your impact</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>

                    {/* Security Info */}
                    <Card className="bg-card/50 backdrop-blur-sm border-border/50">
                      <CardHeader>
                        <CardTitle className="flex items-center space-x-2">
                          <Lock className="h-5 w-5 text-primary" />
                          <span>Secure & Trusted</span>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3 text-sm">
                        <div className="flex items-center space-x-2">
                          <Shield className="h-4 w-4 text-green-500" />
                          <span>CBN approved payment gateways</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Shield className="h-4 w-4 text-green-500" />
                          <span>256-bit SSL encryption</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Shield className="h-4 w-4 text-green-500" />
                          <span>PCI DSS compliant</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Shield className="h-4 w-4 text-green-500" />
                          <span>Tax-deductible receipt</span>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="projects" className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {projects.map((project) => (
                    <Card
                      key={project.id}
                      className="bg-card/50 backdrop-blur-sm border-border/50 hover:bg-card/70 transition-all duration-300"
                    >
                      <CardHeader>
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                            <project.icon className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <CardTitle className="text-lg">{project.title}</CardTitle>
                            <CardDescription>{project.description}</CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>Raised: ₦{project.raised.toLocaleString()}</span>
                            <span>Goal: ₦{project.goal.toLocaleString()}</span>
                          </div>
                          <div className="w-full bg-muted rounded-full h-2">
                            <div
                              className="bg-primary h-2 rounded-full transition-all duration-300"
                              style={{ width: `${project.progress}%` }}
                            />
                          </div>
                          <div className="text-center text-sm text-muted-foreground">{project.progress}% funded</div>
                        </div>

                        <Button
                          className="w-full"
                          onClick={() => {
                            handleSupportProject(project.id, project.title)
                          }}
                        >
                          <Heart className="mr-2 h-4 w-4" />
                          Support This Project
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </section>

      {/* Trust Indicators */}
      <section className="py-20 bg-card/30 backdrop-blur-sm">
        <div className="container px-4">
          <div className="text-center space-y-4 mb-12">
            <h2 className="text-3xl md:text-4xl font-bold">Why Donate With Us?</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Your trust is our priority. Here's how we ensure your donation makes the maximum impact in Nigerian
              communities.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="text-center bg-card/50 backdrop-blur-sm border-border/50">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Shield className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-2">100% Secure</h3>
                <p className="text-muted-foreground text-sm">
                  CBN-approved payment gateways with bank-level security and SSL encryption for all transactions.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center bg-card/50 backdrop-blur-sm border-border/50">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Direct Impact</h3>
                <p className="text-muted-foreground text-sm">
                  85% of every donation goes directly to programs in Nigerian communities, with detailed impact
                  reporting.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center bg-card/50 backdrop-blur-sm border-border/50">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Heart className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Tax Deductible</h3>
                <p className="text-muted-foreground text-sm">
                  Instant tax-deductible receipts and annual giving statements for your records in Nigeria.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Project Support Modal */}
      {showSupportModal && selectedSupportProject && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-background rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Support {selectedSupportProject.title}</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setShowSupportModal(false)
                    setSelectedSupportProject(null)
                  }}
                >
                  ×
                </Button>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="supporter-name">Full Name *</Label>
                  <Input
                    id="supporter-name"
                    value={supporterInfo.name}
                    onChange={(e) => setSupporterInfo({ ...supporterInfo, name: e.target.value })}
                    placeholder="Enter your full name"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="supporter-email">Email *</Label>
                  <Input
                    id="supporter-email"
                    type="email"
                    value={supporterInfo.email}
                    onChange={(e) => setSupporterInfo({ ...supporterInfo, email: e.target.value })}
                    placeholder="Enter your email"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="supporter-phone">Phone (Optional)</Label>
                  <Input
                    id="supporter-phone"
                    type="tel"
                    value={supporterInfo.phone}
                    onChange={(e) => setSupporterInfo({ ...supporterInfo, phone: e.target.value })}
                    placeholder="+234 xxx xxx xxxx"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Support Type *</Label>
                  <Select
                    value={supporterInfo.supportType}
                    onValueChange={(value: any) => setSupporterInfo({ ...supporterInfo, supportType: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="financial">Financial Support</SelectItem>
                      <SelectItem value="volunteer">Volunteer Time</SelectItem>
                      <SelectItem value="resource">Resource Donation</SelectItem>
                      <SelectItem value="advocacy">Advocacy & Awareness</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {supporterInfo.supportType === "financial" && (
                  <div className="space-y-2">
                    <Label htmlFor="support-amount">Support Amount (₦)</Label>
                    <Input
                      id="support-amount"
                      type="number"
                      value={supporterInfo.amount}
                      onChange={(e) => setSupporterInfo({ ...supporterInfo, amount: e.target.value })}
                      placeholder="Enter amount"
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="support-message">Message (Optional)</Label>
                  <Textarea
                    id="support-message"
                    value={supporterInfo.message}
                    onChange={(e) => setSupporterInfo({ ...supporterInfo, message: e.target.value })}
                    placeholder="Tell us how you'd like to support this project..."
                    rows={3}
                  />
                </div>

                <div className="flex space-x-3 pt-4">
                  <Button
                    variant="outline"
                    className="flex-1 bg-transparent"
                    onClick={() => {
                      setShowSupportModal(false)
                      setSelectedSupportProject(null)
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    className="flex-1"
                    onClick={handleSubmitSupport}
                    disabled={!supporterInfo.name || !supporterInfo.email}
                  >
                    Submit Support
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
