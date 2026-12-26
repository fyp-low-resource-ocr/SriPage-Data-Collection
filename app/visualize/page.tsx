import { PublicFormsHeader } from "@/features/public-data-collection/components/public-forms-header";
import { AnnotationViewer } from "./annotation-viewer";

export const metadata = { title: "Visualize annotations | Sri Page" };

export default function VisualizePage() {
  return (
    <main className="public-form-page">
      <PublicFormsHeader />
      <section className="mx-auto max-w-6xl px-5 py-10">
        <h1 className="text-3xl font-semibold tracking-tight">Visualize annotated forms</h1>
        <p className="mt-2 text-sm text-neutral-600">
          Choose a PDF and the matching JSON exported from Sri Page. Both files stay in your browser.
        </p>
        <AnnotationViewer />
      </section>
    </main>
  );
}
