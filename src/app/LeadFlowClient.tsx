"use client";

import dynamic from "next/dynamic";
import type { LeadType } from "../types/lead";

const ComponentApp = dynamic(() => import("../App"), { ssr: false });

type LeadFlowClientProps = {
  leads: LeadType[];
};

export default function LeadFlowClient({ leads }: LeadFlowClientProps) {
  return <ComponentApp initialLeads={leads} />;
}
