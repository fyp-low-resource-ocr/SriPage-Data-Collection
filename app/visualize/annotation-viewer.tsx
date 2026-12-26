"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { PdfPageCanvas, usePdfDocument } from "@/components/pdf-viewer";
import { annotationDocumentSchema, type AnnotationDocument, type SriPageAnnotation } from "@/features/public-data-collection/forms/annotation-types";
import { LABEL_COLORS } from "@/lib/annotation-colors";

export function AnnotationViewer() {
  const [url, setUrl] = useState<string | null>(null);
  const [json, setJson] = useState<File | null>(null);
  const { document, error } = usePdfDocument(url);

  useEffect(() => () => {
    if (url) URL.revokeObjectURL(url);
  }, [url]);

  return (
    <>
      <div className="my-6 grid gap-4 rounded-xl border border-neutral-200 bg-white p-5 text-sm sm:grid-cols-2">
        <label className="min-w-0 font-semibold">
          PDF form
          <input type="file" accept=".pdf,application/pdf" className="input mt-2 w-full cursor-pointer file:mr-3 file:font-semibold"
            onChange={(event) => {
              const file = event.target.files?.[0];
              setUrl(file ? URL.createObjectURL(file) : null);
            }} />
        </label>
        <label className="min-w-0 font-semibold">
          Annotation JSON
          <input type="file" accept=".json,application/json" className="input mt-2 w-full cursor-pointer file:mr-3 file:font-semibold"
            onChange={(event) => setJson(event.target.files?.[0] ?? null)} />
        </label>
      </div>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      {url && !document && !error && <p role="status">Opening PDF…</p>}
      {json && <AnnotationPreview key={url} file={json} pdf={document} />}
    </>
  );
}

function AnnotationPreview({ file, pdf }: {
  file: File;
  pdf: ReturnType<typeof usePdfDocument>["document"];
}) {
  const [result, setResult] = useState<{ file: File; data: AnnotationDocument | null }>();
  const [page, setPage] = useState(1);
  useEffect(() => {
    let active = true;
    file.text().then((text) => annotationDocumentSchema.parse(JSON.parse(text)))
      .then((data) => {
        if (active) {
          setResult({ file, data });
          setPage(1);
        }
      }).catch(() => {
        if (active) setResult({ file, data: null });
      });
    return () => { active = false; };
  }, [file]);

  if (result?.file !== file) return <p role="status">Reading annotations…</p>;
  if (!result.data) return <p role="alert" className="text-red-700">Choose a valid Sri Page annotation JSON file.</p>;
  if (!pdf) return null;
  const { metadata, annotations } = result.data;
  if ((typeof metadata.pages === "number" && metadata.pages !== pdf.numPages)
    || annotations.some((item) => item.page > pdf.numPages)) {
    return <p role="alert" className="text-red-700">The annotation pages don’t match this PDF. Check that both files belong to the same form.</p>;
  }
  const regions = annotations.filter((item) => item.page === page).sort((a, b) => a.readingOrder - b.readingOrder);

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-sm">
        <strong>{regions.length} {regions.length === 1 ? "annotation" : "annotations"} on this page</strong>
        <div className="flex items-center gap-3">
          <button className="button button-secondary" aria-label="Previous page" disabled={page === 1} onClick={() => setPage(page - 1)}><ChevronLeft size={16} /></button>
          <span aria-live="polite">Page {page} of {pdf.numPages}</span>
          <button className="button button-secondary" aria-label="Next page" disabled={page === pdf.numPages} onClick={() => setPage(page + 1)}><ChevronRight size={16} /></button>
        </div>
      </div>
      {regions.length > 0 && <p className="mb-3 text-sm text-neutral-600">Select a box to see its label and text.</p>}
      <Regions key={page} regions={regions}>
        <PdfPageCanvas document={pdf} pageIndex={page - 1} scale={2} />
      </Regions>
    </>
  );
}

function Regions({ regions, children }: { regions: SriPageAnnotation[]; children: ReactNode }) {
  const [selected, setSelected] = useState<SriPageAnnotation>();
  return (
    <>
      <div className="relative mx-auto w-fit max-w-full bg-white shadow-md [&>canvas]:h-auto! [&>canvas]:max-w-full">
        {children}
        {regions.map((item, index) => {
          const [left, top, right, bottom] = item.bbox;
          const color = LABEL_COLORS[item.label];
          const description = [item.label, item.text].filter(Boolean).join(" · ");
          return (
            <button key={index} title={description} aria-label={description} aria-pressed={selected === item}
              className="absolute cursor-pointer border-2 hover:z-10 hover:brightness-75 aria-pressed:z-10 aria-pressed:ring-2"
              style={{
                left: `${left / 10}%`, top: `${top / 10}%`,
                width: `${(right - left) / 10}%`, height: `${(bottom - top) / 10}%`,
                borderColor: color.stroke, backgroundColor: color.fill, color: color.stroke,
              }}
              onClick={() => setSelected(selected === item ? undefined : item)} />
          );
        })}
      </div>
      {selected && (
        <div role="status" className="sticky bottom-3 z-20 mx-auto mt-3 flex max-h-40 items-start gap-3 overflow-auto rounded-lg border border-neutral-200 bg-white p-4 text-sm shadow-lg">
          <strong style={{ color: LABEL_COLORS[selected.label].stroke }}>{selected.label}</strong>
          <span className="flex-1 whitespace-pre-wrap break-words">{selected.text || "No text"}</span>
          <button className="cursor-pointer underline" onClick={() => setSelected(undefined)}>Close</button>
        </div>
      )}
    </>
  );
}
