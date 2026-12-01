import { useMemo } from "react";
import { computeAlerts, type Severity } from "@/lib/alerts";
import { canRead } from "@/lib/permissions";
import { useStore, useUser } from "@/lib/store";
import type { Section } from "@/lib/types";
import { useWeatherAlerts } from "@/lib/useWeatherAlerts";

export const SEV_STYLE: Record<Severity, string> = { danger: "border-danger/40 bg-danger/10", warning: "border-warning/50 bg-warning/10", info: "border-info/30 bg-info/10" };
export const SEV_TEXT: Record<Severity, string> = { danger: "text-danger", warning: "text-warning", info: "text-info" };

/** The app section an alert’s link opens, so people are only shown alerts they may open. */
export function alertSection(to: string): Section {
  const seg = to.split("/")[1] || "dashboard";
  return (["agriculture", "livestock", "inventory", "finance", "employees", "tasks", "notifications"].includes(seg) ? seg : "notifications") as Section;
}

/** Alerts for the active farm, recomputed whenever any record changes. */
export function useAlerts() {
  const data = useStore((s) => s.data);
  const farmId = useStore((s) => s.activeFarmId);
  const weather = useWeatherAlerts();
  const { role } = useUser();
  return useMemo(() => {
    const rank = { danger: 0, warning: 1, info: 2 } as const;
    return [...computeAlerts((c) => (data[c] ?? []).filter((r) => r.farmId === farmId)), ...weather.alerts]
      .filter((a) => canRead(role, alertSection(a.to)))
      .sort((a, b) => rank[a.severity] - rank[b.severity] || (a.date ?? "").localeCompare(b.date ?? ""));
  }, [data, farmId, weather.alerts, role]);
}
