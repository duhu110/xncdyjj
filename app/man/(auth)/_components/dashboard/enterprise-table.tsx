import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { enterpriseTableData } from "./dashboard-data";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Download, Plus } from "lucide-react";

function getLevelVariant(level: string) {
  if (level === "正常") return "secondary";
  if (level === "重点监管") return "default";
  return "destructive";
}

export function EnterpriseTable() {
  return (
    <Card className="rounded-2xl shadow-sm">
      <CardHeader className="gap-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <CardTitle>企业信息台账</CardTitle>
            <CardDescription>
              示例表格，可扩展为筛选、分页、导出等能力
            </CardDescription>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative min-w-[240px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input className="pl-9" placeholder="搜索企业名称/编号/联系人" />
            </div>
            <Button variant="outline">
              <Download className="h-4 w-4" />
              导出
            </Button>
            <Button>
              <Plus className="h-4 w-4" />
              新增企业
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>企业编号</TableHead>
                <TableHead>企业名称</TableHead>
                <TableHead>所属行业</TableHead>
                <TableHead>监管状态</TableHead>
                <TableHead>信用等级</TableHead>
                <TableHead>联系人</TableHead>
                <TableHead>更新时间</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {enterpriseTableData.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.id}</TableCell>
                  <TableCell className="max-w-[260px] truncate">
                    {item.name}
                  </TableCell>
                  <TableCell>{item.industry}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        getLevelVariant(item.level) as
                          | "default"
                          | "secondary"
                          | "destructive"
                      }
                    >
                      {item.level}
                    </Badge>
                  </TableCell>
                  <TableCell>{item.credit}</TableCell>
                  <TableCell>{item.contact}</TableCell>
                  <TableCell>{item.date}</TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" variant="ghost">
                      查看详情
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
