"use client";
import { Document, Page, pdfjs } from "react-pdf";
import { useState, useRef, useEffect } from "react";
import {
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
  Download,
} from "lucide-react";
import { track } from "./analytics";
pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
export default function PDF({
  url,
  title,
  download,
  resume,
}: {
  url: string;
  title: string;
  download?: boolean;
  resume?: boolean;
}) {
  const [width, setWidth] = useState(300),
    [zoom, setZoom] = useState(1),
    [page, setPage] = useState(1),
    [count, setCount] = useState(0);
  const viewport = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = viewport.current!;
    const observer = new ResizeObserver(() =>
      setWidth(Math.max(200, Math.min(1000, el.clientWidth - 34))),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <div
      className="viewer"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" && page < count) setPage(page + 1);
        if (e.key === "ArrowLeft" && page > 1) setPage(page - 1);
      }}
    >
      <div className="tools">
        <button
          aria-label="Zoom out"
          disabled={zoom <= 0.5}
          onClick={() => setZoom(zoom - 0.25)}
        >
          <ZoomOut />
        </button>
        <span>{zoom * 100}%</span>
        <button
          aria-label="Zoom in"
          disabled={zoom >= 2.5}
          onClick={() => setZoom(zoom + 0.25)}
        >
          <ZoomIn />
        </button>
        {count > 1 && (
          <>
            <button
              aria-label="Previous page"
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
            >
              <ChevronLeft />
            </button>
            {page}/{count}
            <button
              aria-label="Next page"
              disabled={page === count}
              onClick={() => setPage(page + 1)}
            >
              <ChevronRight />
            </button>
          </>
        )}
        {download && (
          <a
            aria-label={"Download " + title}
            href={
              url.startsWith("https:")
                ? url.replace("/upload/", "/upload/fl_attachment/")
                : url
            }
            download
            onClick={() => {
              if (resume) track("resume");
            }}
          >
            <Download />
            {resume ? "Download resume" : "Download"}
          </a>
        )}
      </div>
      <div
        data-lenis-prevent
        className="pdfScroll"
        ref={viewport}
        tabIndex={0}
        aria-label={title}
      >
        <Document
          file={url}
          onLoadSuccess={({ numPages }) => setCount(numPages)}
          error="This document could not be loaded."
        >
          <Page
            pageNumber={page}
            width={width * zoom}
            renderTextLayer={false}
            renderAnnotationLayer={false}
            devicePixelRatio={Math.min(2, window.devicePixelRatio)}
          />
        </Document>
      </div>
    </div>
  );
}
