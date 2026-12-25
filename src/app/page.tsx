import { cookies } from "next/headers";
import LeadFlowClient from "./LeadFlowClient";
import { createClient } from "../utils/supabase/server";

export default async function Page() {
  const supabase = createClient(await cookies());
  const { data: leads, error } = await supabase.from("leads").select();

  return <LeadFlowClient />;
}
