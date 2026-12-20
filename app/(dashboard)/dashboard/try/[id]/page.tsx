import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import TryTemplateContent from "@/components/dashboard/TryTemplateContent";
import LoadingState from "@/components/ui/LoadingState";
import PageHeader from "@/components/ui/PageHeader";
import { getTemplate } from "@/lib/data/templates";
import { getTemplateDefinition } from "@/templates/registry";

// "/dashboard/try/<template id>": "Try it in the editor" on a template's page
// comes here (2026-12-16). It puts that template on the customer's free
// practice website and opens the editor. Signed-out visitors make an account
// (or log in) first and are brought straight back (proxy.ts).
export const metadata: Metadata = { title: "Try a template" };

export default function TryPage({ params }: PageProps<"/dashboard/try/[id]">) {
  return (
    <Suspense fallback={<LoadingState label="Opening the template" />}>
      <Try params={params} />
    </Suspense>
  );
}

async function Try({ params }: Pick<PageProps<"/dashboard/try/[id]">, "params">) {
  const { id } = await params;
  const template = await getTemplate(id);
  if (!template || !getTemplateDefinition(id)) notFound();
  return (
    <>
      <PageHeader title={`Try ${template.name}`} description="Your free practice website is where you can try any template." />
      <TryTemplateContent templateId={template.id} templateName={template.name} />
    </>
  );
}
