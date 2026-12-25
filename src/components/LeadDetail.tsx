"use client";

import type { LeadType } from "../types/lead";

type LeadDetailProps = {
  id: string;
};

export default function LeadDetail({ id }: LeadDetailProps) {
  let leads;
  try {
    const stockedLeads = localStorage.getItem("leads");
    if (stockedLeads) leads = JSON.parse(stockedLeads);
  } catch (e) {
    console.error(e);
  }

  const currentLead: LeadType | null = leads
    ? leads.find((l: LeadType) => l.id === id)
    : null;

  return <div>{currentLead ? currentLead.full_name : ""}</div>;
}
