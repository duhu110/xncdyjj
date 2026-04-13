import { Button } from "@/components/ui/button";
import { CalendarDays, Download, Filter } from "lucide-react";
import { StatsCards } from "./_components/dashboard/stats-cards";
import { EnterpriseTrendChart } from "./_components/dashboard/enterprise-trend-chart";
import { IndustryPieChart } from "./_components/dashboard/industry-pie-chart";
import { EnterpriseTable } from "./_components/dashboard/enterprise-table";
import { RecentActivities } from "./_components/dashboard/recent-activities";

export default function ManAuthHomePage() {
  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline">
            <CalendarDays className="h-4 w-4" />
            2026年4月
          </Button>
          <Button variant="outline">
            <Filter className="h-4 w-4" />
            筛选条件
          </Button>
          <Button>
            <Download className="h-4 w-4" />
            导出报表
          </Button>
        </div>
      </section>
      <StatsCards />
      <section className="grid gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <EnterpriseTrendChart />
        </div>
        <div>
          <IndustryPieChart />
        </div>
      </section>
      <section className="grid gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <EnterpriseTable />
        </div>
        <div>
          <RecentActivities />
        </div>
      </section>
    </div>
  );
}
