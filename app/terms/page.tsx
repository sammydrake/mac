import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Terms of Service | Mac Anthony Charity Foundation",
  description: "Terms of Service for Mac Anthony Charity Foundation",
}

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-foreground mb-8">Terms of Service</h1>

          <div className="prose prose-lg max-w-none text-muted-foreground space-y-6">
            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">Acceptance of Terms</h2>
              <p>
                By accessing and using the Mac Anthony Charity Foundation website, you accept and agree to be bound by
                the terms and provision of this agreement. If you do not agree to abide by the above, please do not use
                this service.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">Use License</h2>
              <p>
                Permission is granted to temporarily download one copy of the materials on Mac Anthony Charity
                Foundation's website for personal, non-commercial transitory viewing only. This is the grant of a
                license, not a transfer of title, and under this license you may not:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Modify or copy the materials</li>
                <li>Use the materials for any commercial purpose or for any public display</li>
                <li>Attempt to reverse engineer any software contained on the website</li>
                <li>Remove any copyright or other proprietary notations from the materials</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">Donations and Contributions</h2>
              <p>
                All donations made through our website are final and non-refundable unless required by law. We reserve
                the right to refuse or return any donation at our discretion. Donors are responsible for ensuring the
                accuracy of their donation information.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">Volunteer Services</h2>
              <p>
                Volunteer opportunities are subject to our approval and screening process. We reserve the right to
                decline volunteer applications or terminate volunteer relationships at any time. Volunteers must comply
                with our policies and procedures.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">Event Registration</h2>
              <p>
                Event registrations are subject to availability and our approval. We reserve the right to cancel or
                reschedule events with reasonable notice. Participants must comply with event guidelines and safety
                requirements.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">Disclaimer</h2>
              <p>
                The materials on Mac Anthony Charity Foundation's website are provided on an 'as is' basis. Mac Anthony
                Charity Foundation makes no warranties, expressed or implied, and hereby disclaims and negates all other
                warranties including without limitation, implied warranties or conditions of merchantability, fitness
                for a particular purpose, or non-infringement of intellectual property or other violation of rights.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">Limitations</h2>
              <p>
                In no event shall Mac Anthony Charity Foundation or its suppliers be liable for any damages (including,
                without limitation, damages for loss of data or profit, or due to business interruption) arising out of
                the use or inability to use the materials on the website.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">Governing Law</h2>
              <p>
                These terms and conditions are governed by and construed in accordance with the laws of Nigeria and you
                irrevocably submit to the exclusive jurisdiction of the courts in that state or location.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">Contact Information</h2>
              <p>If you have any questions about these Terms of Service, please contact us at:</p>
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
