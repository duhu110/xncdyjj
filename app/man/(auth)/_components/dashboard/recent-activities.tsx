import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { activityData } from "./dashboard-data";

export function RecentActivities() {
  return (
    <Card className="rounded-2xl shadow-sm">
      <CardHeader>
        <CardTitle>近期动态</CardTitle>
        <CardDescription>企业数据更新、异常预警与监管动作示例</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activityData.map((item) => (
            <div
              key={item.id}
              className="flex items-start justify-between gap-4 rounded-xl border p-4"
            >
              <div className="space-y-1">
                <div className="font-medium">{item.title}</div>
                <div className="text-sm text-muted-foreground">{item.time}</div>
              </div>
              <Badge variant="outline">{item.type}</Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
