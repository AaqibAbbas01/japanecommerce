import { useTranslations } from "next-intl"
import { Link } from "@/i18n/routing"

export const Footer = () => {
  const t = useTranslations("Footer")
  const nav = useTranslations("Nav")

  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="mx-auto max-w-[1440px] px-4 pb-8 pt-14 sm:px-6 lg:px-8">
        <div className="mb-12 grid gap-8 border-b border-primary-foreground/10 pb-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <h3 className="text-3xl font-semibold">Naaz Indocraft</h3>
            <p className="mt-3 max-w-xl text-sm leading-7 text-primary-foreground/70">
              Timeless ethnic wear shaped by Indian craft, earthy color, soft detail, and modern grace.
            </p>
            <p className="mt-4 text-sm text-primary-foreground/70">
              Email:{" "}
              <a href="mailto:Info@naazindocraft.com" className="text-primary-foreground underline-offset-4 hover:underline">
                Info@naazindocraft.com
              </a>
            </p>
          </div>
          <form className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              placeholder="Your name"
              className="h-12 min-w-0 rounded-lg border border-primary-foreground/15 bg-primary-foreground/8 px-4 text-sm text-primary-foreground outline-none placeholder:text-primary-foreground/45 focus:border-accent"
            />
            <input
              type="email"
              placeholder={t("emailPlaceholder")}
              className="h-12 min-w-0 rounded-lg border border-primary-foreground/15 bg-primary-foreground/8 px-4 text-sm text-primary-foreground outline-none placeholder:text-primary-foreground/45 focus:border-accent"
            />
            <textarea
              placeholder="Tell us what you are looking for"
              className="min-h-24 rounded-lg border border-primary-foreground/15 bg-primary-foreground/8 px-4 py-3 text-sm text-primary-foreground outline-none placeholder:text-primary-foreground/45 focus:border-accent sm:col-span-2"
            />
            <button type="button" className="h-12 rounded-full bg-accent px-6 text-sm font-semibold text-accent-foreground transition hover:bg-accent/90 sm:col-span-2 sm:justify-self-end">
              Send Enquiry
            </button>
          </form>
        </div>
        {/* Main grid */}
        <div className="mb-12 grid grid-cols-2 gap-8 sm:grid-cols-4">
          {/* Resources */}
          <div>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-primary-foreground">
              Resources
            </h4>
            <ul className="space-y-3 text-sm text-primary-foreground/60">
              <li>
                <Link href="/products" className="transition-colors hover:text-white">
                  {nav("shop")}
                </Link>
              </li>
              <li>
                <Link href="/categories/sarees" className="transition-colors hover:text-white">
                  {nav("sarees")}
                </Link>
              </li>
              <li>
                <Link href="/categories/lehengas" className="transition-colors hover:text-white">
                  {nav("lehengas")}
                </Link>
              </li>
              <li>
                <Link href="/categories/kurtas" className="transition-colors hover:text-white">
                  {nav("kurtas")}
                </Link>
              </li>
              <li>
                <Link href="/categories/kimonos" className="transition-colors hover:text-white">
                  {nav("kimonos")}
                </Link>
              </li>
              <li>
                <Link href="/categories/accessories" className="transition-colors hover:text-white">
              {nav("accessories")}
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition-colors hover:text-white">
                  {nav("about")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Help */}
          <div>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-primary-foreground">
              {t("support")}
            </h4>
            <ul className="space-y-3 text-sm text-primary-foreground/60">
              <li>
                <span className="cursor-pointer transition-colors hover:text-white">
                  {t("faq")}
                </span>
              </li>
              <li>
                <span className="cursor-pointer transition-colors hover:text-white">
                  {t("shipping")}
                </span>
              </li>
              <li>
                <span className="cursor-pointer transition-colors hover:text-white">
                  {t("contact")}
                </span>
              </li>
              <li>
                <Link href="/wishlist" className="transition-colors hover:text-white">
                  {nav("wishlist")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-primary-foreground">
              {t("company")}
            </h4>
            <ul className="space-y-3 text-sm text-primary-foreground/60">
              <li>
                <Link href="/about" className="transition-colors hover:text-white">
                  {t("about")}
                </Link>
              </li>
              <li>
                <a href="mailto:Info@naazindocraft.com" className="transition-colors hover:text-white">
                  {t("contact")}
                </a>
              </li>
              <li>
                <span className="cursor-pointer transition-colors hover:text-white">
                  {t("privacy")}
                </span>
              </li>
              <li>
                <span className="cursor-pointer transition-colors hover:text-white">
                  {t("terms")}
                </span>
              </li>
            </ul>
          </div>

          {/* Brand */}
          <div>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-primary-foreground">
              Get in touch
            </h4>
            <p className="text-sm leading-7 text-primary-foreground/60">
              For styling, sizing, gifting, and custom order enquiries, write to us and our team will respond personally.
            </p>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col items-start justify-between gap-3 border-t border-primary-foreground/10 pt-6 sm:flex-row sm:items-center">
          <p className="text-xs text-primary-foreground/50">
            &copy; {new Date().getFullYear()} Naaz Indocraft. {t("rights")}.
          </p>
          <div className="flex items-center gap-5 text-xs text-primary-foreground/50">
            <span className="cursor-pointer transition-colors hover:text-white">{t("privacy")}</span>
            <span className="cursor-pointer transition-colors hover:text-white">{t("terms")}</span>
            <a href="mailto:Info@naazindocraft.com" className="transition-colors hover:text-white">{t("contact")}</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
