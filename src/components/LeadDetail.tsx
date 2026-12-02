"use client";

import { useEffect, useState } from "react";
import type { LeadType } from "../types/lead";

type LeadDetailProps = {
  id: number;
};

export default function LeadDetail({ id }: LeadDetailProps) {
  const [currentLead, setCurrentLead] = useState<LeadType>();
  useEffect(() => {
    let leads;
    try {
      const stockedLeads = localStorage.getItem("leads");
      if (stockedLeads) leads = JSON.parse(stockedLeads);
    } catch (e) {
      console.error(e);
    }
    setCurrentLead(leads.find((l: LeadType) => l.id === id));
  }, [id]);

  return <div>{currentLead ? currentLead.fullName : ""}</div>;
}
