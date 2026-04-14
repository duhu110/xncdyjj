import { StatsCards } from "../_components/crop/stats-cards";
import { EnterpriseTable } from "../_components/crop/enterprise-table";

export default function ManAuthCropHomePage() {
    return (
        <div className="space-y-3">
            <StatsCards />
            <EnterpriseTable />
        </div>
    );
}
