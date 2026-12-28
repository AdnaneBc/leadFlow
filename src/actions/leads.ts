"use server";

import { cookies } from "next/headers";
import { createClient } from "../utils/supabase/server";
import type { NewLead } from "../types/lead";
import { revalidatePath } from "next/cache";
import { type LeadUpdates } from "../types/lead";

type AddLeadReturn = {
  error?: string;
  success?: string;
};

export async function addLead(
  _previousState: AddLeadReturn,
  formData: FormData,
): Promise<AddLeadReturn> {
  const supabase = createClient(await cookies());

  const full_name = formData.get("fullName")?.toString().trim();
  const email = formData.get("email")?.toString().trim();
  const society = formData.get("society")?.toString().trim();
  const estimated_value = Number(formData.get("estimatedValue"));
  const status = formData.get("status");

  if (!full_name || !email || !society || !formData.get("estimatedValue")) {
    return { error: "Merci de remplir tous les champs." };
  }
  if (!Number.isFinite(estimated_value) || estimated_value <= 0) {
    return { error: "La valeur doit être supérieure à 0." };
  }
  // -

  if (
    status !== "new" &&
    status !== "contacted" &&
    status !== "qualified" &&
    status !== "won" &&
    status !== "lost"
  ) {
    return { error: "Ce choix n'existe pas " };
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
  return { success: "Lead ajouté avec succès" };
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
  if (updates.full_name !== undefined) {
    if (typeof updates.full_name !== "string" || !updates.full_name.trim())
      throw new Error("nom complet invalide");
    updatedLead.full_name = updates.full_name.trim();
  }
  // 3b. society : même règle que full_name
  if (updates.society !== undefined) {
    if (typeof updates.society !== "string" || !updates.society.trim())
      throw new Error("le nom de société est invalide");
    updatedLead.society = updates.society.trim();
  }
  // 3c. estimated_value présent ? → nombre fini > 0 ? → copie, sinon throw

  if (updates.estimated_value !== undefined) {
    if (
      !Number.isFinite(updates.estimated_value) ||
      updates.estimated_value <= 0
    ) {
      throw new Error("La valeur doit être supérieure à 0.");
    }

    updatedLead.estimated_value = updates.estimated_value;
  }
  // 3d. status présent ? → une des 5 valeurs ? → copie, sinon throw
  if (updates.status !== undefined) {
    if (
      updates.status !== "new" &&
      updates.status !== "contacted" &&
      updates.status !== "qualified" &&
      updates.status !== "won" &&
      updates.status !== "lost"
    ) {
      throw new Error("Ce choix n'existe pas ");
    }
    updatedLead.status = updates.status;
  }
  // 4. objet final vide ? → throw "Rien à modifier"
  if (Object.keys(updatedLead).length === 0) throw new Error("Rien à modifier");
  // 5. client supabase
  const supabase = createClient(await cookies());
  // 6. update(objet final) + eq id + select()
  const { data: leads, error } = await supabase
    .from("leads")
    .update(updatedLead)
    .eq("id", id)
    .select();
  // 7. error ? → throw ; aucune ligne renvoyée ? → throw
  if (error)
    throw new Error(`impossible de mettre à jour le lead ${error.message}`);
  if (leads.length === 0)
    throw new Error("ead introuvable ou modification refusée");
  // 8. revalidatePath
  revalidatePath("/");
}
