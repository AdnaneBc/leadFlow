import { useActionState, useEffect, useState, type ChangeEvent } from "react";
import {
  type LeadType,
  type LeadUpdates,
  type leadsFilterByStatus,
} from "./types/lead";
import Lead from "./components/Lead";
import { getLeadByStatus, searchLeads } from "./components/leads-util";
import { track } from "./analytics";
import ConsentBanner from "./components/ConsentBanner";
import Input from "./components/ui/Input";
import Select from "./components/ui/Select";
import Button from "./components/ui/Button";
import { addLead, deleteLead, updateLead } from "./actions/leads";

const SELECT_OPTIONS = ["new", "contacted", "qualified", "won", "lost"];

const FIELD_NAMES: Record<string, string> = {
  full_name: "full_name",
  society: "company",
  estimated_value: "estimated_value",
};

type LeadsProps = { leads: LeadType[] };

function App({ leads }: LeadsProps) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<leadsFilterByStatus>("tous");
  let currentLeads = searchLeads(leads, query);

  useEffect(() => {
    if (query.trim() === "") return;
    const timer = setTimeout(() => {
      track("search_leads", {
        query_length: query.length,
        results_count: searchLeads(leads, query).length,
      });
    }, 1000);
    return () => clearTimeout(timer);
  }, [query, leads]);

  function changeFilterHandler(e: ChangeEvent<HTMLSelectElement>) {
    const value = e.target.value;
    track("filter_leads", {
      lead_status: value === "tous" ? "all" : value,
    });
    setFilter(value as leadsFilterByStatus);
  }
  if (filter) currentLeads = getLeadByStatus(currentLeads, filter);

  async function deleteLeadOnClick(id: string) {
    const currentLead = leads.find((lead) => lead.id === id);
    if (currentLead) {
      track("delete_lead", {
        lead_status: currentLead.status,
      });
      // setLeads((currentLeads) => currentLeads.filter((lead) => lead.id !== id));
      await deleteLead(id);
    }
  }

  async function updateLeadOnClick(id: string, updatedData: LeadUpdates) {
    const lead = leads.find((lead) => lead.id === id);
    if (!lead) return;
    if (updatedData.status) {
      track("change_lead_status", {
        previous_status: lead.status,
        new_status: updatedData.status,
      });
    } else {
      const fieldNames = Object.keys(updatedData)
        .filter((key) => {
          const k = key as keyof LeadUpdates;
          return updatedData[k] !== lead[k];
        })
        .map((key) => FIELD_NAMES[key] ?? key);
      if (fieldNames.length > 0) {
        track("update_lead", {
          fields_changed: fieldNames.join(","),
        });
      }
    }
    await updateLead(id, updatedData);

    // setLeads((currentLeads) =>
    //   currentLeads.map((lead) =>
    //     lead.id === id ? { ...lead, ...updatedData, id: lead.id } : lead,
    //   ),
    // );
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    setQuery(e.target.value);
  }

  const [state, action, isPending] = useActionState(addLead, {});

  return (
    <main>
      <h1>LeadFlow</h1>
      <section id="add-lead">
        <h2>Ajouter un lead</h2>
        <form action={action}>
          <Input
            type="text"
            name="fullName"
            id="fullName"
            placeholder="full name"
            text="Nom complet"
          />
          <Input
            type="email"
            name="email"
            id="email"
            placeholder="email"
            text="Email"
          />
          <Input
            type="text"
            name="society"
            id="society"
            placeholder="society"
            text="Entreprise"
          />

          <Input
            type="number"
            name="estimatedValue"
            id="estimatedValue"
            placeholder="estimated value"
            text="Valeur estimée"
          />

          <Select
            name="status"
            id="status"
            options={SELECT_OPTIONS}
            text="statut"
          />
          <Button
            type="submit"
            text={isPending ? "Ajout en cours" : "Ajouter un lead"}
          />
        </form>
        {state.error && <div>Erreur lors de la procédure : {state.error}</div>}
        {state.success && <div>{state.success}</div>}
      </section>

      <section id="searchSection">
        <form
          onSubmit={(e) => {
            e.preventDefault();
          }}
        >
          <Input
            type="text"
            name="search"
            id="search"
            value={query}
            placeholder="Search"
            onChange={handleChange}
            aria-label="Recherche"
          />
          <Select
            name="filter"
            options={["tous", ...SELECT_OPTIONS]}
            id="filter"
            value={filter}
            onChange={changeFilterHandler}
            aria-label="Filtrer par statut"
          />
        </form>
      </section>
      <section id="leads">
        {currentLeads.length === 0 ? (
          <p>Aucun lead trouvé</p>
        ) : (
          <ul>
            {currentLeads.map((lead) => (
              <Lead
                lead={lead}
                key={lead.id}
                onDeleteLead={deleteLeadOnClick}
                onUpdateLead={updateLeadOnClick}
              />
            ))}
          </ul>
        )}
      </section>
      <ConsentBanner />
    </main>
  );
}

export default App;
