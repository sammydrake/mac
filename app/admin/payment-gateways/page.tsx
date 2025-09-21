"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Plus, Edit, Trash2, CreditCard, Smartphone, Building } from "lucide-react"
import { type PaymentGateway, getPaymentGateways, savePaymentGateway, deletePaymentGateway } from "@/lib/data-storage"

const nigerianGateways = [
  {
    name: "paystack",
    display_name: "Paystack",
    description: "Accept payments via cards, bank transfers, USSD, and mobile money",
    logo_url: "/paystack-logo.png",
    supported_methods: ["cards", "bank_transfer", "ussd", "mobile_money"],
    default_fees: { percentage: 1.5, fixed_fee: 100 },
  },
  {
    name: "flutterwave",
    display_name: "Flutterwave",
    description: "Comprehensive payment solution for cards, bank transfers, and mobile payments",
    logo_url: "/flutterwave-logo.png",
    supported_methods: ["cards", "bank_transfer", "mobile_money", "ussd"],
    default_fees: { percentage: 1.4, fixed_fee: 0 },
  },
  {
    name: "interswitch",
    display_name: "Interswitch",
    description: "Leading Nigerian payment processor with Verve card support",
    logo_url: "/interswitch-logo.png",
    supported_methods: ["cards", "bank_transfer", "pos"],
    default_fees: { percentage: 1.5, fixed_fee: 50 },
  },
  {
    name: "remita",
    display_name: "Remita",
    description: "Government-approved payment platform with bank integration",
    logo_url: "/remita-logo.png",
    supported_methods: ["bank_transfer", "ussd", "cards"],
    default_fees: { percentage: 1.0, fixed_fee: 0 },
  },
  {
    name: "monnify",
    display_name: "Monnify",
    description: "Fast and secure payment processing with instant settlements",
    logo_url: "/monnify-logo.png",
    supported_methods: ["cards", "bank_transfer", "ussd"],
    default_fees: { percentage: 1.5, fixed_fee: 100 },
  },
  {
    name: "kuda",
    display_name: "Kuda Bank",
    description: "Digital bank with integrated payment solutions",
    logo_url: "/kuda-logo.png",
    supported_methods: ["bank_transfer", "cards"],
    default_fees: { percentage: 0.5, fixed_fee: 0 },
  },
  {
    name: "opay",
    display_name: "OPay",
    description: "Mobile payment platform with wallet and card support",
    logo_url: "/opay-logo.png",
    supported_methods: ["mobile_money", "cards", "bank_transfer"],
    default_fees: { percentage: 1.2, fixed_fee: 0 },
  },
]

const paymentMethodIcons = {
  cards: CreditCard,
  bank_transfer: Building,
  ussd: Smartphone,
  mobile_money: Smartphone,
  pos: CreditCard,
}

export default function PaymentGatewaysPage() {
  const [gateways, setGateways] = useState<PaymentGateway[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingGateway, setEditingGateway] = useState<PaymentGateway | null>(null)
  const [selectedTemplate, setSelectedTemplate] = useState("")

  const [formData, setFormData] = useState({
    name: "",
    display_name: "",
    description: "",
    logo_url: "",
    is_active: true,
    supported_methods: [] as string[],
    fees: { percentage: 0, fixed_fee: 0 },
    api_keys: { public_key: "", secret_key: "", merchant_id: "" },
  })

  useEffect(() => {
    loadGateways()
  }, [])

  const loadGateways = () => {
    const data = getPaymentGateways()
    setGateways(data)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const gatewayData: PaymentGateway = {
      id: editingGateway?.id || Date.now().toString(),
      ...formData,
      created_at: editingGateway?.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    savePaymentGateway(gatewayData)
    loadGateways()
    resetForm()
    setIsDialogOpen(false)
  }

  const handleEdit = (gateway: PaymentGateway) => {
  setEditingGateway(gateway)
  setFormData({
    name: gateway.name || "",
    display_name: gateway.display_name || "",
    description: gateway.description || "",
    logo_url: gateway.logo_url || "",
    is_active: gateway.is_active ?? true,
    supported_methods: gateway.supported_methods || [],
    fees: {
      percentage: gateway.fees?.percentage ?? 0,
      fixed_fee: gateway.fees?.fixed_fee ?? 0,
    },
    api_keys: {
      public_key: gateway.api_keys?.public_key || "",
      secret_key: gateway.api_keys?.secret_key || "",
      merchant_id: gateway.api_keys?.merchant_id || "",
    },
  })
  setIsDialogOpen(true)
}


  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this payment gateway?")) {
      deletePaymentGateway(id)
      loadGateways()
    }
  }

  const handleTemplateSelect = (templateName: string) => {
  const template = nigerianGateways.find((g) => g.name === templateName)
  if (template) {
    setFormData({
      ...formData,
      name: template.name || "",
      display_name: template.display_name || "",
      description: template.description || "",
      logo_url: template.logo_url || "",
      supported_methods: template.supported_methods || [],
      fees: {
        percentage: template.default_fees?.percentage ?? 0,
        fixed_fee: template.default_fees?.fixed_fee ?? 0,
      },
    })
  }
}


  const resetForm = () => {
    setFormData({
      name: "",
      display_name: "",
      description: "",
      logo_url: "",
      is_active: true,
      supported_methods: [],
      fees: { percentage: 0, fixed_fee: 0 },
      api_keys: { public_key: "", secret_key: "", merchant_id: "" },
    })
    setEditingGateway(null)
    setSelectedTemplate("")
  }

  const toggleMethod = (method: string) => {
    setFormData((prev) => ({
      ...prev,
      supported_methods: prev.supported_methods.includes(method)
        ? prev.supported_methods.filter((m) => m !== method)
        : [...prev.supported_methods, method],
    }))
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Payment Gateways</h1>
          <p className="text-muted-foreground">Manage Nigerian payment gateways for donations</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="mr-2 h-4 w-4" />
              Add Gateway
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingGateway ? "Edit" : "Add"} Payment Gateway</DialogTitle>
              <DialogDescription>Configure a Nigerian payment gateway for processing donations</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              {!editingGateway && (
                <div className="space-y-2">
                  <Label>Quick Setup Template</Label>
                  <Select
                    value={selectedTemplate}
                    onValueChange={(value) => {
                      setSelectedTemplate(value)
                      handleTemplateSelect(value)
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a Nigerian payment gateway template" />
                    </SelectTrigger>
                    <SelectContent>
                      {nigerianGateways.map((gateway) => (
                        <SelectItem key={gateway.name} value={gateway.name}>
                          {gateway.display_name} - {gateway.description}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Gateway Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., paystack"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="display_name">Display Name</Label>
                  <Input
                    id="display_name"
                    value={formData.display_name}
                    onChange={(e) => setFormData({ ...formData, display_name: e.target.value })}
                    placeholder="e.g., Paystack"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Brief description of the payment gateway"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="logo_url">Logo URL (Optional)</Label>
                <Input
                  id="logo_url"
                  value={formData.logo_url}
                  onChange={(e) => setFormData({ ...formData, logo_url: e.target.value })}
                  placeholder="https://example.com/logo.png"
                />
              </div>

              <div className="space-y-3">
                <Label>Supported Payment Methods</Label>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(paymentMethodIcons).map(([method, Icon]) => (
                    <div key={method} className="flex items-center space-x-2">
                      <Checkbox
                        id={method}
                        checked={formData.supported_methods.includes(method)}
                        onCheckedChange={() => toggleMethod(method)}
                      />
                      <Icon className="h-4 w-4" />
                      <Label htmlFor={method} className="capitalize">
                        {method.replace("_", " ")}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="percentage">Fee Percentage (%)</Label>
                  <Input
                    id="percentage"
                    type="number"
                    step="0.1"
                    value={formData.fees.percentage}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        fees: { ...formData.fees, percentage: Number.parseFloat(e.target.value) || 0 },
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fixed_fee">Fixed Fee (₦)</Label>
                  <Input
                    id="fixed_fee"
                    type="number"
                    value={formData.fees.fixed_fee}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        fees: { ...formData.fees, fixed_fee: Number.parseInt(e.target.value) || 0 },
                      })
                    }
                  />
                </div>
              </div>

              <div className="space-y-3">
                <Label>API Configuration</Label>
                <div className="space-y-2">
                  <Input
                    placeholder="Public Key"
                    value={formData.api_keys.public_key}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        api_keys: { ...formData.api_keys, public_key: e.target.value },
                      })
                    }
                  />
                  <Input
                    placeholder="Secret Key"
                    type="password"
                    value={formData.api_keys.secret_key}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        api_keys: { ...formData.api_keys, secret_key: e.target.value },
                      })
                    }
                  />
                  <Input
                    placeholder="Merchant ID (if required)"
                    value={formData.api_keys.merchant_id}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        api_keys: { ...formData.api_keys, merchant_id: e.target.value },
                      })
                    }
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="is_active"
                  checked={formData.is_active}
                  onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                />
                <Label htmlFor="is_active">Active</Label>
              </div>

              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">{editingGateway ? "Update" : "Add"} Gateway</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6">
        {gateways.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <CreditCard className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Payment Gateways</h3>
              <p className="text-muted-foreground text-center mb-4">
                Add Nigerian payment gateways to start accepting donations
              </p>
              <Button onClick={() => setIsDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Add Your First Gateway
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {gateways.map((gateway) => (
              <Card key={gateway.id} className="relative">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      {gateway.logo_url ? (
                        <img
                          src={gateway.logo_url || "/placeholder.svg"}
                          alt={gateway.display_name}
                          className="h-8 w-8 object-contain"
                        />
                      ) : (
                        <CreditCard className="h-8 w-8 text-primary" />
                      )}
                      <div>
                        <CardTitle className="text-lg">{gateway.display_name}</CardTitle>
                        <Badge variant={gateway.is_active ? "default" : "secondary"}>
                          {gateway.is_active ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">{gateway.description}</p>

                  <div className="space-y-2">
                    <Label className="text-xs font-medium">Payment Methods</Label>
                    <div className="flex flex-wrap gap-1">
                      {gateway.supported_methods.map((method) => {
                        const Icon = paymentMethodIcons[method as keyof typeof paymentMethodIcons]
                        return (
                          <Badge key={method} variant="outline" className="text-xs">
                            <Icon className="h-3 w-3 mr-1" />
                            {method.replace("_", " ")}
                          </Badge>
                        )
                      })}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs font-medium">Fees</Label>
                    <p className="text-sm">
                      {gateway.fees.percentage}% + ₦{gateway.fees.fixed_fee}
                    </p>
                  </div>

                  <div className="flex justify-end space-x-2">
                    <Button size="sm" variant="outline" onClick={() => handleEdit(gateway)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => handleDelete(gateway.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
