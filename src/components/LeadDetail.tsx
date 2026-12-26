import type { LeadType } from "../types/lead";

type LeadDetailProps = {
  initialLead: LeadType;
};

export default function LeadDetail({ initialLead }: LeadDetailProps) {
  return <div>{initialLead.full_name}</div>;
}
