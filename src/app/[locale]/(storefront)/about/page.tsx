import { getTranslations, setRequestLocale } from "next-intl/server"
import { Link } from "@/i18n/routing"
import { ArrowRight, Mail, Scissors, Sparkles, Users } from "lucide-react"

const AboutPage = async ({
  params,
}: {
  params: Promise<{ locale: string }>
}) => {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations("Home")

  const sections = [
    {
      icon: Users,
      title: t("whoWeAre"),
      body: t("whoWeAreDesc"),
    },
    {
      icon: Scissors,
      title: t("whatWeDo"),
      body: t("whatWeDoDesc"),
    },
    {
      icon: Sparkles,
      title: t("history"),
      body: t("historyDesc"),
    },
    {
      icon: Mail,
      title: t("founders"),
      body: t("foundersDesc"),
    },
  ]

  return (
    <div className="bg-background">
      <section className="relative overflow-hidden border-b border-border/80 bg-[radial-gradient(circle_at_top,rgba(201,140,97,0.18),transparent_42%),linear-gradient(180deg,rgba(255,250,243,1),rgba(248,239,226,1))]">
        <div className="mx-auto max-w-[1440px] px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="max-w-4xl">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-accent">
              {t("aboutSubtitle")}
            </p>
            <h1 className="max-w-3xl text-4xl font-semibold leading-tight sm:text-5xl lg:text-6xl">
              {t("aboutTitle")}
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
              Naaz Indocraft celebrates timeless ethnic expression through soft detail,
              earthy elegance, and silhouettes designed for the modern generation.
            </p>
          </div>
        </div>
      </section>

      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1440px]">
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {sections.map((section, index) => (
              <article
                key={section.title}
                className="group rounded-[1.5rem] border border-border bg-card p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/5"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-accent">
                  <section.icon className="h-5 w-5" />
                </div>
                <h2 className="text-xl font-semibold">{section.title}</h2>
                <p className="mt-4 text-sm leading-7 text-muted-foreground">
                  {section.body}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-muted px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-[1440px] gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-[2rem] bg-primary p-8 text-primary-foreground shadow-2xl shadow-black/10 sm:p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-foreground/65">
              Timeless Ethnic. Modern Grace
            </p>
            <h2 className="mt-4 max-w-2xl text-3xl font-semibold leading-tight sm:text-4xl">
              Crafted to feel rooted in heritage and effortless in the present.
            </h2>
            <p className="mt-5 max-w-2xl text-sm leading-8 text-primary-foreground/72 sm:text-base">
              From festive dressing to meaningful gifting, Naaz Indocraft brings
              together curation, detail, and warmth so every piece feels personal.
            </p>
          </div>

          <div className="rounded-[2rem] border border-border bg-card p-8 shadow-sm sm:p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
              Contact
            </p>
            <h2 className="mt-4 text-2xl font-semibold sm:text-3xl">
              Reach the Naaz Indocraft team
            </h2>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">
              For styling, gifting, sizing, and product enquiries, write to us and
              we will respond personally.
            </p>
            <a
              href="mailto:Info@naazindocraft.com"
              className="mt-8 inline-flex items-center gap-2 rounded-full border border-border bg-background px-5 py-3 text-sm font-semibold transition hover:border-primary/30 hover:bg-secondary/60"
            >
              Info@naazindocraft.com
            </a>
            <div className="mt-8">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground transition hover:bg-accent/90"
              >
                Browse Collection <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default AboutPage
