"use client";

export function PrintReceiptButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="py-2.5 px-4 rounded-xl bg-on-surface hover:bg-primary text-surface font-label-md text-label-md font-bold transition-colors shadow-sm"
    >
      Download / Print Receipt (PDF)
    </button>
  );
}
