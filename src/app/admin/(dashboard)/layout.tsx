import { AdminSidebar } from "@/components/admin/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"

const DashboardLayout = ({ children }: { children: React.ReactNode }) => (
  <TooltipProvider>
    <div className="flex min-h-screen">
      <AdminSidebar />
      <main className="flex-1 overflow-auto bg-muted/30">
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl">{children}</div>
      </main>
    </div>
  </TooltipProvider>
)

export default DashboardLayout
