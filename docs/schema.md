1- table leads : 
- id: uuid primary;
- full_name: text required;
email: text required;
society: text required;
estimate_value: real required;
status: text default new;
created_at : timestamptz

4 - src/App.tsx:26: const stockedLeads = localStorage.getItem("leads");
src/App.tsx:40: localStorage.setItem("leads", JSON.stringify(leads));
src/components/LeadDetail.tsx:12: const stockedLeads = localStorage.getItem("leads");
src/components/ConsentBanner.tsx:6: const consentStatus = localStorage.getItem("consent");
src/components/ConsentBanner.tsx:17: localStorage.setItem("consent", "granted");
src/components/ConsentBanner.tsx:21: localStorage.setItem("consent", "denied");
