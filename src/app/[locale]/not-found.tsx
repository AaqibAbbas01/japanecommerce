import { Link } from "@/i18n/routing"
import { Button } from "@/components/ui/button"

const NotFound = () => (
  <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center px-4">
    <h1 className="font-serif text-6xl font-bold text-primary">404</h1>
    <p className="text-lg text-muted-foreground">
      The page you are looking for does not exist.
    </p>
    <Button asChild>
      <Link href="/">Go Home</Link>
    </Button>
  </div>
)

export default NotFound
