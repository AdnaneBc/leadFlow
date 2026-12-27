export type LeadStatus = "new" | "contacted" | "qualified" | "won" | "lost";
export type leadsFilterByStatus = LeadStatus | "tous";
export type LeadType = {
  id: string;
  full_name: string;
  email: string;
  society: string;
  estimated_value: number;
  status: LeadStatus;
  created_at: string;
};

export type NewLead = Omit<LeadType, "id" | "created_at">;

export type LeadUpdates = Partial<Omit<LeadType, "id">>;
