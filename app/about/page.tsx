import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Heart, Users, Globe, Award, Target, Lightbulb } from "lucide-react"
import Image from "next/image"

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="py-20 lg:py-32">
        <div className="container px-4">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <Badge variant="secondary" className="text-sm">
              About Mac Anthony Charity Foundation
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold text-balance">
              Our Story of
              <span className="text-primary"> Hope & Impact</span>
            </h1>
            <p className="text-xl text-muted-foreground text-balance max-w-3xl mx-auto">
              Founded in 2010, Mac Anthony Charity Foundation has been dedicated to creating sustainable change in
              communities worldwide through innovative projects, volunteer initiatives, and transparent philanthropy.
            </p>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-20 bg-card/30 backdrop-blur-sm">
        <div className="container px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <h2 className="text-3xl md:text-4xl font-bold">Our Mission</h2>
                <p className="text-lg text-muted-foreground">
                  To empower communities worldwide by providing sustainable solutions to poverty, education gaps, and
                  environmental challenges through collaborative partnerships and innovative approaches.
                </p>
              </div>

              <div className="space-y-4">
                <h2 className="text-3xl md:text-4xl font-bold">Our Vision</h2>
                <p className="text-lg text-muted-foreground">
                  A world where every community has access to clean water, quality education, healthcare, and economic
                  opportunities, creating a foundation for lasting prosperity and hope.
                </p>
              </div>
            </div>

            <div className="relative">
              <Image
                src="/diverse-group-of-volunteers-working-together-in-co.png"
                alt="Our team working in the community"
                width={600}
                height={500}
                className="rounded-lg"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-20">
        <div className="container px-4">
          <div className="text-center space-y-4 mb-12">
            <h2 className="text-3xl md:text-4xl font-bold">Our Core Values</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              These principles guide everything we do and shape our approach to creating positive change.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Heart,
                title: "Compassion",
                description:
                  "We approach every situation with empathy and understanding, putting human dignity at the center of our work.",
              },
              {
                icon: Target,
                title: "Impact-Focused",
                description:
                  "Every project is designed for measurable, sustainable impact that creates lasting positive change.",
              },
              {
                icon: Users,
                title: "Community-Driven",
                description:
                  "We work with communities, not for them, ensuring local ownership and cultural sensitivity.",
              },
              {
                icon: Globe,
                title: "Global Perspective",
                description:
                  "We think globally while acting locally, understanding interconnected challenges and solutions.",
              },
              {
                icon: Award,
                title: "Excellence",
                description:
                  "We strive for the highest standards in everything we do, from project execution to donor stewardship.",
              },
              {
                icon: Lightbulb,
                title: "Innovation",
                description:
                  "We embrace creative solutions and new technologies to maximize our effectiveness and reach.",
              },
            ].map((value, index) => (
              <Card
                key={index}
                className="text-center bg-card/50 backdrop-blur-sm border-border/50 hover:bg-card/70 transition-all duration-300"
              >
                <CardHeader>
                  <div className="mx-auto w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                    <value.icon className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="text-xl">{value.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-center">{value.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Our Impact */}
      <section className="py-20 bg-card/30 backdrop-blur-sm">
        <div className="container px-4">
          <div className="text-center space-y-4 mb-12">
            <h2 className="text-3xl md:text-4xl font-bold">Our Impact by the Numbers</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Over 14 years of dedicated service, we've achieved remarkable milestones together.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { number: "50,000+", label: "Lives Directly Impacted" },
              { number: "200+", label: "Projects Completed" },
              { number: "45", label: "Countries Served" },
              { number: "$1.2M+", label: "Funds Raised" },
              { number: "500+", label: "Active Volunteers" },
              { number: "25+", label: "Partner Organizations" },
              { number: "150+", label: "Schools Built/Supported" },
              { number: "300+", label: "Water Wells Installed" },
            ].map((stat, index) => (
              <div key={index} className="text-center space-y-2">
                <div className="text-3xl md:text-4xl font-bold text-primary">{stat.number}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20">
        <div className="container px-4">
          <div className="text-center space-y-4 mb-12">
            <h2 className="text-3xl md:text-4xl font-bold">Meet Our Leadership Team</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Dedicated professionals committed to making a lasting difference in the world.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                name: "Sarah Johnson",
                role: "Executive Director",
                bio: "With over 15 years in international development, Sarah leads our strategic vision and global partnerships.",
                image: "/professional-woman-executive-director.png",
              },
              {
                name: "Michael Chen",
                role: "Program Director",
                bio: "Michael oversees all field operations and ensures our projects deliver measurable impact in communities.",
                image: "/professional-man-program-director.png",
              },
              {
                name: "Dr. Amara Okafor",
                role: "Director of Health Initiatives",
                bio: "A public health expert, Dr. Okafor leads our healthcare and clean water programs across Africa.",
                image: "/professional-woman-doctor-health-director.png",
              },
            ].map((member, index) => (
              <Card key={index} className="text-center bg-card/50 backdrop-blur-sm border-border/50">
                <CardHeader>
                  <div className="mx-auto w-32 h-32 rounded-full overflow-hidden mb-4">
                    <Image
                      src={member.image && member.image.trim() !== "" ? member.image : "/placeholder.svg"}
                      alt={member.name}
                      width={128}
                      height={128}
                      className="object-cover w-full h-full"
                    />
                  </div>
                  <CardTitle className="text-xl">{member.name}</CardTitle>
                  <Badge variant="secondary">{member.role}</Badge>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-center">{member.bio}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
