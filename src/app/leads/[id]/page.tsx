import { cookies } from "next/headers";
import { createClient } from "../../../utils/supabase/server";
import LeadDetail from "../../../components/LeadDetail";
import { notFound } from "next/navigation";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = createClient(await cookies());
  const { data: lead, error } = await supabase
    .from("leads")
    .select()
    .eq("id", id)
    .maybeSingle();
  if (error) {
    throw new Error(`Impossible de charger le lead : ${error.message}`);
  }
  if (!lead) notFound();
  return <LeadDetail initialLead={lead} />;
}
