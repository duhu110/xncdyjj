import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppHeader } from "./_components/app-header";
import { AppSidebar } from "./_components/app-sidebar";

export default function ManAuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <AppSidebar />
      {/* 恢复最纯粹的 flex 布局，不做任何样式包装 */}
      <SidebarInset className="flex h-screen flex-col overflow-hidden">
        {/* Header 内部已经写好了 margin，它会在顶部飘着 */}
        <AppHeader />
        {/* 下方的滚动内容区，自带安全边距 */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}