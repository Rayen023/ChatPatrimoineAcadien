import { type GalleryItem, ModalDialog } from "@chatacadien/ui";
import { ExternalLink, ImageOff, Maximize2 } from "lucide-react";
import { useState } from "react";
import type { PatrimoineStrings } from "../i18n";

interface GalleryGridProps {
  items: GalleryItem[];
  strings: PatrimoineStrings;
  showEmptyNotice?: boolean;
}

function formatPhotoMeta(item: GalleryItem, referencePrefix: string): string {
  return `${item.year} · ${item.locality}${
    item.reference ? ` · ${referencePrefix} ${item.reference}` : ""
  }`;
}

export function GalleryGrid({
  items,
  strings,
  showEmptyNotice = false,
}: GalleryGridProps) {
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  if (items.length === 0) {
    if (!showEmptyNotice) return null;
    return (
      <div className="flex items-start gap-2.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-3 text-sm text-[var(--text-secondary)]">
        <ImageOff className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
        <p>{strings.emptyGallery}</p>
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="tabular-nums rounded bg-[var(--accent-soft)] px-2.5 py-1 font-semibold text-[var(--accent)]">
          {items.length}{" "}
          {items.length > 1 ? strings.photoPlural : strings.photoSingular}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {items.map((item) => (
          <figure
            key={item.url}
            className="flex flex-col overflow-hidden rounded-md border border-[var(--border-subtle)] bg-[var(--bg-page)] shadow-[var(--shadow-xs)] transition-[border-color,box-shadow] duration-150 ease-out hover:border-[var(--accent-border)]"
          >
            <button
              type="button"
              onClick={() => setLightboxItem(item)}
              aria-label={`${strings.enlarge} ${item.title}`}
              className="group focus-visible:-outline-offset-4 relative h-72 w-full overflow-hidden bg-[var(--bg-subtle)] sm:h-80 md:h-96"
            >
              <img
                width={640}
                height={480}
                src={item.url}
                alt={item.title}
                loading="lazy"
                className="h-full w-full object-contain transition-transform duration-200 ease-out group-hover:scale-[1.02]"
              />
              <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded bg-[#1f1b18]/75 px-2.5 py-1.5 text-xs font-medium text-white opacity-100 pointer-fine:opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
                <Maximize2 className="h-3.5 w-3.5" />
                <span>{strings.enlarge}</span>
              </span>
            </button>

            <figcaption className="wrap-anywhere flex flex-1 flex-col justify-between gap-2.5 p-4 text-xs">
              <div className="space-y-1.5">
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:underline"
                >
                  <span>{item.title}</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                </a>
                <p className="tabular-nums text-[var(--text-secondary)]">
                  {formatPhotoMeta(item, strings.referencePrefix)}
                </p>
              </div>

              {item.description && (
                <p className="border-t border-[var(--border-subtle)] pt-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {item.description}
                </p>
              )}
            </figcaption>
          </figure>
        ))}
      </div>

      <ModalDialog
        open={lightboxItem !== null}
        onClose={() => setLightboxItem(null)}
        title={lightboxItem?.title ?? ""}
        subtitle={
          lightboxItem
            ? formatPhotoMeta(lightboxItem, strings.referencePrefix)
            : undefined
        }
        closeLabel={strings.close}
        maxWidthClassName="max-w-5xl"
        backdropClassName="bg-[#1f1b18]/75 backdrop-blur-xs"
        bodyClassName="min-h-0 overflow-y-auto overscroll-contain wrap-anywhere"
        headerActions={
          lightboxItem && (
            <a
              href={lightboxItem.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-page)] px-2.5 py-1.5 text-xs font-medium text-[var(--accent)] hover:border-[var(--accent-border)]"
            >
              <span>{strings.openOriginal}</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )
        }
      >
        {lightboxItem && (
          <>
            <div className="flex min-h-0 flex-1 items-center justify-center bg-[#1f1b18] p-4">
              <img
                width={1200}
                height={900}
                src={lightboxItem.url}
                alt={lightboxItem.title}
                className="max-h-[72vh] h-auto w-auto object-contain"
              />
            </div>

            {lightboxItem.description && (
              <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                {lightboxItem.description}
              </div>
            )}
          </>
        )}
      </ModalDialog>
    </div>
  );
}
