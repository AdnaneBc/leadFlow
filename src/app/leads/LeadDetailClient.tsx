"use client";

import dynamic from "next/dynamic";

const LeadDetail = dynamic(() => import("../../components/LeadDetail"), {
  ssr: false,
});

type LeadDetailsProps = {
  id: number;
};

export default function LeadDetailClient({ id }: LeadDetailsProps) {
  return <LeadDetail id={id} />;
}
