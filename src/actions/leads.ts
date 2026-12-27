"use server";

import { cookies } from "next/headers";
import { createClient } from "../utils/supabase/server";
import type { NewLead } from "../types/lead";
import { revalidatePath } from "next/cache";
import { type LeadUpdates } from "../types/lead";

export async function addLead(formData: FormData) {
  const supabase = createClient(await cookies());

  const full_name = formData.get("fullName")?.toString().trim();
  const email = formData.get("email")?.toString().trim();
  const society = formData.get("society")?.toString().trim();
  const estimated_value = Number(formData.get("estimatedValue"));
  const status = formData.get("status");

  if (!full_name || !email || !society || !formData.get("estimatedValue")) {
    throw new Error("Merci de remplir tous les champs.");
  }
  if (!Number.isFinite(estimated_value) || estimated_value <= 0) {
    throw new Error("La valeur doit être supérieure à 0.");
  }
  // -

  if (
    status !== "new" &&
    status !== "contacted" &&
    status !== "qualified" &&
    status !== "won" &&
    status !== "lost"
  ) {
    throw new Error("Ce choix n'existe pas ");
  }

  const newLead: NewLead = {
    full_name,
    email,
    society,
    estimated_value,
    status,
  };
  const { error } = await supabase.from("leads").insert(newLead);
  if (error) throw new Error(`impossible d'ajouter le lead ${error.message}`);
  revalidatePath("/");
}

export async function deleteLead(id: string) {
  const supabase = createClient(await cookies());
  const { error } = await supabase.from("leads").delete().eq("id", id);
  if (error)
    throw new Error(`impossible de supprimer le lead ${error.message}`);
  revalidatePath("/");
}

export async function updateLead(id: string, updates: LeadUpdates) {
  // 1. id : chaîne non vide ? sinon throw
  if (!id) throw new Error("id non valide");
  // 2. objet final vide, typé LeadUpdates
  const updatedLead: LeadUpdates = {};
  // 3a. full_name présent ? → string non vide après trim ? → copie, sinon throw
  if (updates.full_name?.trim()) updatedLead.full_name = updates.full_name;
  // 3b. society : même règle que full_name
  if (updates.society?.trim()) updatedLead.society = updates.society;
  // 3c. estimated_value présent ? → nombre fini > 0 ? → copie, sinon throw
  if (
    updates.estimated_value &&
    Number.isFinite(updates.estimated_value) &&
    updates.estimated_value > 0
  )
    updatedLead.estimated_value = updates.estimated_value;
  // 3d. status présent ? → une des 5 valeurs ? → copie, sinon throw
  if (
    updates.status &&
    (updates.status === "new" ||
      updates.status === "contacted" ||
      updates.status === "qualified" ||
      updates.status === "won" ||
      updates.status === "lost")
  ) {
    updatedLead.status = updates.status;
  }
  // 4. objet final vide ? → throw "Rien à modifier"
  if (!updatedLead) throw new Error("Rien à modifier");
  // 5. client supabase
  const supabase = createClient(await cookies());
  // 6. update(objet final) + eq id + select()
  const { error } = await supabase
    .from("leads")
    .update(updatedLead)
    .eq("id", id);
  // 7. error ? → throw ; aucune ligne renvoyée ? → throw
  if (error)
    throw new Error(`impossible de mettre à jour le lead ${error.message}`);
  // 8. revalidatePath
  revalidatePath("/");
}
