import { Header } from "@/components/storefront/header"
import { Footer } from "@/components/storefront/footer"
import { StorefrontHero } from "@/components/storefront/storefront-hero"

const StorefrontLayout = ({ children }: { children: React.ReactNode }) => (
  <>
    <Header />
    <StorefrontHero />
    <main className="flex-1">{children}</main>
    <Footer />
  </>
)

export default StorefrontLayout
