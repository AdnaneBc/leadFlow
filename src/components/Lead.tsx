import { useState, type SubmitEvent } from "react";
import type { LeadType, LeadUpdates } from "../types/lead";
import Button from "./ui/Button";
import Input from "./ui/Input";
import StatusBadge from "./ui/StatusBadge";

type LeadProps = {
  lead: LeadType;
  onDeleteLead: (id: string) => void;
  onUpdateLead: (id: string, updatedData: LeadUpdates) => void;
};
const Lead = ({ lead, onDeleteLead, onUpdateLead }: LeadProps) => {
  const [isEditing, setIsEditing] = useState(false);

  function modifyLead() {
    setIsEditing((isEditing) => !isEditing);
  }

  function submitUpdates(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const full_name = formData.get("fullName")?.toString().trim();
    const society = formData.get("society")?.toString().trim();
    const estimated_value = Number(formData.get("estimatedValue"));
    if (
      !full_name ||
      !society ||
      !Number.isFinite(estimated_value) ||
      estimated_value <= 0
    )
      return;
    onUpdateLead(lead.id, { full_name, society, estimated_value });
    setIsEditing(false);
  }
  return (
    <li className="Card">
      <p className="fullName">{lead.full_name.toUpperCase()}</p>
      <p>{lead.email}</p>
      <p>{lead.society}</p>
      <p>
        {lead.estimated_value.toLocaleString("fr-FR", {
          style: "currency",
          currency: "EUR",
        })}{" "}
      </p>
      <StatusBadge leadStatus={lead.status} />
      <div className="buttons">
        <Button
          variante="danger"
          onClick={() => onDeleteLead(lead.id)}
          text="Supprimer le lead"
        />

        {lead.status.toLowerCase() !== "contacted" && (
          <Button
            onClick={() => onUpdateLead(lead.id, { status: "contacted" })}
            text="Marquer comme contacté"
          />
        )}
        <Button
          type="button"
          onClick={modifyLead}
          text={isEditing ? "Annuler" : "Modifier"}
        />
      </div>
      {isEditing && (
        <form onSubmit={submitUpdates}>
          <Input
            type="text"
            name="fullName"
            text="Nom complet"
            defaultValue={lead.full_name}
            id={`full_name-${lead.id}`}
          />

          <Input
            type="text"
            id={`society-${lead.id}`}
            name="society"
            defaultValue={lead.society}
            text="Entreprise"
          />

          <Input
            type="number"
            id={`estimatedValue-${lead.id}`}
            name="estimatedValue"
            defaultValue={lead.estimated_value}
            text="Valeur estimée"
            step="any"
          />

          <Button type="submit" text="Enregistrer" />
        </form>
      )}
    </li>
  );
};

export default Lead;
