import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Privacy Policy | Mac Anthony Charity Foundation",
  description: "Privacy Policy for Mac Anthony Charity Foundation",
}

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-foreground mb-8">Privacy Policy</h1>

          <div className="prose prose-lg max-w-none text-muted-foreground space-y-6">
            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">Information We Collect</h2>
              <p>Mac Anthony Charity Foundation collects information you provide directly to us, such as when you:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Make a donation or contribution</li>
                <li>Register for events or volunteer opportunities</li>
                <li>Subscribe to our newsletter</li>
                <li>Contact us through our website or other means</li>
                <li>Apply for volunteer positions</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">How We Use Your Information</h2>
              <p>We use the information we collect to:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Process donations and provide receipts</li>
                <li>Communicate with you about our programs and services</li>
                <li>Send newsletters and updates about our work</li>
                <li>Coordinate volunteer activities and events</li>
                <li>Respond to your inquiries and provide support</li>
                <li>Improve our website and services</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">Information Sharing</h2>
              <p>
                We do not sell, trade, or otherwise transfer your personal information to third parties without your
                consent, except as described in this policy. We may share information with:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Service providers who assist us in operating our website and conducting our activities</li>
                <li>Payment processors for donation transactions</li>
                <li>Legal authorities when required by law</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">Data Security</h2>
              <p>
                We implement appropriate security measures to protect your personal information against unauthorized
                access, alteration, disclosure, or destruction. However, no method of transmission over the internet is
                100% secure.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">Your Rights</h2>
              <p>You have the right to:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Access and update your personal information</li>
                <li>Unsubscribe from our communications</li>
                <li>Request deletion of your personal data</li>
                <li>Contact us with questions about this policy</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">Contact Us</h2>
              <p>If you have questions about this Privacy Policy, please contact us at:</p>
              <div className="bg-muted p-4 rounded-lg">
                <p>
                  <strong>Mac Anthony Charity Foundation</strong>
                </p>
                <p>Email: info@macanthonycharityfoundation.org</p>
                <p>Phone: +234 (0) 704-153-0578</p>
                <p>Address: No 3. Gboyega. Awomolo Close, Canaan Estate, Life Camp, Abuja Fct, Nigeria</p>
              </div>
            </section>

            <section>
              <p className="text-sm text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</p>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}
