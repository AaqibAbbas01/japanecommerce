import { useTranslations } from "next-intl"
import { Link } from "@/i18n/routing"

export const Footer = () => {
  const t = useTranslations("Footer")
  const nav = useTranslations("Nav")

  return (
    <footer className="bg-[oklch(0.18_0.026_58)] text-white">
      <div className="mx-auto max-w-[1440px] px-4 pb-8 pt-14 sm:px-6 lg:px-8">
        <div className="mb-12 grid gap-8 border-b border-white/10 pb-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <h3 className="text-3xl font-semibold">Ethnique</h3>
            <p className="mt-3 max-w-xl text-sm leading-7 text-white/62">
              Premium ethnic wear crafted for weddings, festivals, travel, and modern everyday ceremony.
            </p>
          </div>
          <form className="flex flex-col gap-3 sm:flex-row lg:justify-end">
            <input
              type="email"
              placeholder={t("emailPlaceholder")}
              className="h-12 min-w-0 rounded-full border border-white/15 bg-white/8 px-5 text-sm text-white outline-none placeholder:text-white/45 focus:border-white/40 sm:w-80"
            />
            <button className="h-12 rounded-full bg-white px-6 text-sm font-semibold text-foreground transition hover:bg-white/90">
              {t("subscribe")}
            </button>
          </form>
        </div>
        {/* Main grid */}
        <div className="mb-12 grid grid-cols-2 gap-8 sm:grid-cols-4">
          {/* Resources */}
          <div>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-white">
              Resources
            </h4>
            <ul className="space-y-3 text-sm text-white/55">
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
            </ul>
          </div>

          {/* Help */}
          <div>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-white">
              {t("support")}
            </h4>
            <ul className="space-y-3 text-sm text-white/55">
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
                <Link href="/orders" className="transition-colors hover:text-white">
                  {nav("myOrders")}
                </Link>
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
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-white">
              {t("company")}
            </h4>
            <ul className="space-y-3 text-sm text-white/55">
              <li>
                <span className="cursor-pointer transition-colors hover:text-white">
                  {t("about")}
                </span>
              </li>
              <li>
                <span className="cursor-pointer transition-colors hover:text-white">
                  {t("contact")}
                </span>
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
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-white">
              Visit
            </h4>
            <p className="text-sm leading-7 text-white/55">
              Personal styling support available for bridal parties, festive wardrobes, and cultural gifting.
            </p>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 sm:flex-row sm:items-center">
          <p className="text-xs text-white/45">
            &copy; {new Date().getFullYear()} Ethnique. {t("rights")}.
          </p>
          <div className="flex items-center gap-5 text-xs text-white/45">
            <span className="cursor-pointer transition-colors hover:text-white">{t("privacy")}</span>
            <span className="cursor-pointer transition-colors hover:text-white">{t("terms")}</span>
            <span className="cursor-pointer transition-colors hover:text-white">{t("contact")}</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
