import {
  ArrowDownRight,
  ArrowUpRight,
  Building2,
  ShieldAlert,
  UserPlus,
  WalletCards,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { statsCards } from "./dashboard-data";

const icons = [Building2, UserPlus, ShieldAlert, WalletCards];

export function StatsCards() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {statsCards.map((item, index) => {
        const Icon = icons[index];
        const isUp = item.trend === "up";

        return (
          <Card key={item.title} className="rounded-2xl shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {item.title}
              </CardTitle>
              <div className="rounded-xl border p-2">
                <Icon className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-semibold tracking-tight">
                {item.value}
              </div>
              <div className="mt-2 flex items-center gap-2 text-sm">
                <span
                  className={
                    isUp
                      ? "inline-flex items-center gap-1 text-emerald-600"
                      : "inline-flex items-center gap-1 text-orange-600"
                  }
                >
                  {isUp ? (
                    <ArrowUpRight className="h-4 w-4" />
                  ) : (
                    <ArrowDownRight className="h-4 w-4" />
                  )}
                  {item.change}
                </span>
                <span className="text-muted-foreground">
                  {item.description}
                </span>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
