table leads : 
- id: uuid primary key, default gen_random_uuid();
- full_name: text not null;
email: text not null,
society: text not null,
estimated_value: numeric(10,2) not null,
status: text not null default 'new'
                             check (status in ('new' ,'contacted' ,'qualified' ,'won' ,'lost'))
created_at : timestamptz not null default now()

4 - src/App.tsx:26: const stockedLeads = localStorage.getItem("leads");
src/App.tsx:40: localStorage.setItem("leads", JSON.stringify(leads));
src/components/LeadDetail.tsx:12: const stockedLeads = localStorage.getItem("leads");
src/components/ConsentBanner.tsx:6: const consentStatus = localStorage.getItem("consent");
src/components/ConsentBanner.tsx:17: localStorage.setItem("consent", "granted");
src/components/ConsentBanner.tsx:21: localStorage.setItem("consent", "denied");
