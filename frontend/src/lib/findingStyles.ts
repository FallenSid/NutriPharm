import { CircleHelp, ShieldAlert, TriangleAlert, type LucideIcon } from "lucide-react";
import type { EvidenceLevel, FindingCategory } from "@/types";

interface FindingStyle {
  label: string;
  plural: string;
  icon: LucideIcon;
  /** Pill badge */
  badge: string;
  /** Card left accent + border */
  card: string;
  /** Icon tile */
  iconWrap: string;
  /** Summary tile */
  tile: string;
}

export const findingStyles: Record<FindingCategory, FindingStyle> = {
  "known-interaction": {
    label: "Known interaction",
    plural: "Known interactions",
    icon: ShieldAlert,
    badge: "bg-danger-bg text-danger border-danger-border",
    card: "border-l-danger border-line",
    iconWrap: "bg-danger-bg text-danger",
    tile: "border-danger-border bg-danger-bg/60 text-danger",
  },
  "potential-finding": {
    label: "Potential finding",
    plural: "Potential findings",
    icon: TriangleAlert,
    badge: "bg-warn-bg text-warn border-warn-border",
    card: "border-l-warn-border border-line",
    iconWrap: "bg-warn-bg text-warn",
    tile: "border-warn-border bg-warn-bg/60 text-warn",
  },
  "insufficient-data": {
    label: "Insufficient data",
    plural: "Insufficient data",
    icon: CircleHelp,
    badge: "bg-nodata-bg text-nodata border-nodata-border",
    card: "border-l-nodata-border border-line",
    iconWrap: "bg-nodata-bg text-nodata",
    tile: "border-nodata-border bg-nodata-bg text-nodata",
  },
};

export const evidenceLabels: Record<EvidenceLevel, string> = {
  label: "Drug-label documented",
  studies: "Published studies",
  limited: "Limited evidence",
  none: "No record",
};
