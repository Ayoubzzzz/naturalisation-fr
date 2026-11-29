import { readFile } from "node:fs/promises";
import { getDocument, OPS } from "pdfjs-dist/legacy/build/pdf.mjs";

export interface PdfLine {
  text: string;
  y: number; // distance from page top
  fontSize: number;
}

export interface TableRow {
  index: number; // 1-based, top to bottom, header row included
  top: number; // distance from page top
  bottom: number;
  text: string; // "" when the row has no text layer
}

export interface PdfPage {
  page: number; // 1-based
  lines: PdfLine[]; // all text, grouped by baseline
  rows: TableRow[]; // cells of the bordered table, if any
}

type Item = { x: number; y: number; str: string; size: number };

/**
 * Reads a PDF page by page: text lines, plus table rows found from the
 * drawn cell borders (rectangles wider than `minRowWidth`). Rows are what
 * the question list is made of; reading them avoids guessing where a
 * wrapped question ends, and reveals rows whose text layer is missing.
 */
export async function readPdfPages(path: string, minRowWidth = 300): Promise<PdfPage[]> {
  const data = new Uint8Array(await readFile(path));
  const pdf = await getDocument({ data, useSystemFonts: true, isEvalSupported: false, verbosity: 0 }).promise;
  const pages: PdfPage[] = [];

  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const height = page.getViewport({ scale: 1 }).height;

    const content = await page.getTextContent();
    const items: Item[] = [];
    for (const it of content.items) {
      if (!("str" in it) || it.str.trim() === "") continue;
      const [, , , d, x, yPdf] = it.transform;
      items.push({ x, y: height - yPdf, str: it.str, size: Math.abs(d) });
    }

    pages.push({ page: p, lines: groupLines(items), rows: tableRows(await rowEdges(page, height, minRowWidth), items) });
  }
  return pages;
}

function groupLines(items: Item[]): PdfLine[] {
  const rows = new Map<number, Item[]>();
  for (const it of items) {
    const key = [...rows.keys()].find((k) => Math.abs(k - it.y) <= 2) ?? it.y;
    if (!rows.has(key)) rows.set(key, []);
    rows.get(key)!.push(it);
  }
  return [...rows.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([y, its]) => ({ y, text: joinItems(its), fontSize: Math.max(...its.map((i) => i.size)) }));
}

const joinItems = (its: Item[]) =>
  [...its].sort((a, b) => a.y - b.y || a.x - b.x).map((i) => i.str).join(" ").replace(/\s+/g, " ").trim();

/** Horizontal edges (distance from top) of wide rectangles, merged when < 2pt apart. */
async function rowEdges(page: Awaited<ReturnType<Awaited<ReturnType<typeof getDocument>["promise"]>["getPage"]>>, height: number, minWidth: number) {
  const ol = await page.getOperatorList();
  const edges: number[] = [];
  ol.fnArray.forEach((fn, i) => {
    if (fn !== OPS.constructPath) return;
    const [ops, coords] = ol.argsArray[i] as [number[], number[]];
    let k = 0;
    for (const op of ops) {
      if (op === OPS.rectangle) {
        const [, y, w, h] = coords.slice(k, k + 4);
        if (Math.abs(w) > minWidth) edges.push(height - y, height - (y + h));
        k += 4;
      } else if (op === OPS.moveTo || op === OPS.lineTo) k += 2;
      else if (op === OPS.curveTo) k += 6;
      else if (op === OPS.curveTo2 || op === OPS.curveTo3) k += 4;
    }
  });
  const sorted = [...edges].sort((a, b) => a - b);
  const merged: number[] = [];
  for (const e of sorted) if (!merged.length || e - merged[merged.length - 1] > 2) merged.push(e);
  return merged;
}

/**
 * A table row = the band between two consecutive edges, 8 to 40pt tall.
 * The table ends at the first band that isn't a row (other page frames
 * below it are ignored).
 */
function tableRows(edges: number[], items: Item[]): TableRow[] {
  const rows: TableRow[] = [];
  for (let i = 0; i < edges.length - 1; i++) {
    const top = edges[i];
    const bottom = edges[i + 1];
    const isRow = bottom - top >= 8 && bottom - top <= 40;
    if (!isRow && rows.length) break;
    if (!isRow) continue;
    const inside = items.filter((it) => it.y > top && it.y < bottom);
    rows.push({ index: rows.length + 1, top: Math.round(top), bottom: Math.round(bottom), text: joinItems(inside) });
  }
  return rows;
}
