"use client";

import { useMutation } from "@tanstack/react-query";
import { useTRPC } from "@/trpc/client";
import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import JSZip from "jszip";
import Papa from "papaparse";
import { MergedFilm } from "@/lib/types/data";

const CHUNK_SIZE = 250;

export default function ProfileData() {
  const trpc = useTRPC();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const TRPC_IMPORT_DATA = useMutation(trpc.settings.importData.mutationOptions());

  const [films, setFilms] = useState<MergedFilm[]>([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState({
    processed: 0,
    total: 0,
    imported: 0,
    errors: 0,
    done: false,
  });

  const canSubmit = !TRPC_IMPORT_DATA.isPending && !isLoading && films.length > 0;

  const clearFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const resetProgress = () => {
    setProgress({
      processed: 0,
      total: 0,
      imported: 0,
      errors: 0,
      done: false,
    });
  };

  const resetWithError = (message: string) => {
    setFilms([]);
    setErrorMessage(message);
    resetProgress();
    clearFileInput();
  };

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!canSubmit) return;

    const total = films.length;
    setIsImporting(true);
    setErrorMessage("");
    setProgress({ processed: 0, total, imported: 0, errors: 0, done: false });

    let importedSoFar = 0;
    let errorsSoFar = 0;

    try {
      for (let i = 0; i < total; i += CHUNK_SIZE) {
        const chunk = films.slice(i, i + CHUNK_SIZE);
        const result = await TRPC_IMPORT_DATA.mutateAsync({ rows: chunk });

        importedSoFar += result.imported ?? 0;
        errorsSoFar += result.errors ?? 0;

        setProgress({
          processed: Math.min(i + chunk.length, total),
          total,
          imported: importedSoFar,
          errors: errorsSoFar,
          done: false,
        });
      }

      setProgress({
        processed: total,
        total,
        imported: importedSoFar,
        errors: errorsSoFar,
        done: true,
      });
      setFilms([]);
      clearFileInput();
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? `Import stopped at ${progress.processed}/${total}: ${err.message}`
          : "Import failed partway through."
      );
    } finally {
      setIsImporting(false);
    }
  };

  const handleUpload = async (file: File | undefined) => {
    TRPC_IMPORT_DATA.reset();
    resetProgress();

    if (!file) {
      resetWithError("Please select a ZIP file.");
      return;
    }

    const isZip =
      file.name.toLowerCase().endsWith(".zip") ||
      file.type === "application/zip" ||
      file.type === "application/x-zip-compressed";

    if (!isZip) {
      resetWithError("Please upload a .zip file.");
      return;
    }

    setIsLoading(true);
    setErrorMessage("");

    try {
      const zip = await JSZip.loadAsync(file);
      const merged = new Map<string, MergedFilm>();

      const extractLettId = (url = ""): string | undefined => {
        const match = url.trim().match(/boxd\.it\/([a-zA-Z0-9]+)/);
        return match?.[1];
      };

      const getOrCreate = (url: string, name: string, year: string): MergedFilm => {
        const lettId = extractLettId(url);
        const key = lettId ?? `${name.trim().toLowerCase()}|${year.trim()}`;
        if (!merged.has(key)) {
          merged.set(key, { key, lettId, name: name.trim(), year: year.trim() });
        }
        return merged.get(key)!;
      };

      // Letterboxd ZIPs sometimes nest files inside a subfolder (e.g. "letterboxd-user/watched.csv")
      const findEntry = (filename: string) =>
        zip.file(filename) ??
        zip.file(new RegExp(`(^|/)${filename}$`, "i"))[0] ??
        null;

      const readCsv = async (filename: string) => {
        const entry = findEntry(filename);
        if (!entry) return [];
        const text = await entry.async("string");
        return Papa.parse<Record<string, string>>(text, {
          header: true,
          skipEmptyLines: true,
        }).data;
      };

      for (const row of await readCsv("watched.csv")) {
        if (row.Name) {
          getOrCreate(row["Letterboxd URI"], row.Name, row.Year ?? "").seenAt = row["Date"];
        }
      }

      for (const row of await readCsv("ratings.csv")) {
        if (row.Name) {
          const raw = row.Rating?.trim();
          const parsed = raw ? Number(raw) : NaN;
          const isHalfStar =
            Number.isFinite(parsed) &&
            parsed >= 0.5 &&
            parsed <= 5 &&
            Number.isInteger(parsed * 2);

          if (isHalfStar) {
            const item = getOrCreate(row["Letterboxd URI"], row.Name, row.Year ?? "");
            item.rating = parsed * 2;
            item.ratedAt = row["Date"];
          }
        }
      }

      for (const row of await readCsv("watchlist.csv")) {
        if (row.Name) {
          getOrCreate(row["Letterboxd URI"], row.Name, row.Year ?? "").watchlistedAt = row["Date"];
        }
      }

      for (const row of await readCsv("likes/films.csv")) {
        if (row.Name) {
          getOrCreate(row["Letterboxd URI"], row.Name, row.Year ?? "").favoritedAt = row["Date"];
        }
      }

      const list = Array.from(merged.values());
      if (list.length === 0) {
        resetWithError("No Letterboxd CSV files found in that ZIP.");
        return;
      }

      setFilms(list);
    } catch (err) {
      resetWithError(err instanceof Error ? err.message : "Could not read ZIP file.");
    } finally {
      setIsLoading(false);
    }
  };

  const onDrop = (e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    setDragging(false);
    clearFileInput();
    handleUpload(e.dataTransfer.files[0]);
  };

  const handleZipUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.currentTarget.files?.[0];
    handleUpload(file);
  };

  return (
    <div className="flex gap-6">
      <div>
        <h2 className="pb-2">Import Letterboxd ZIP</h2>
        <form
          onSubmit={handleSubmit}
          onDragOver={(e) => e.preventDefault()}
          onDragEnter={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              setDragging(false);
            }
          }}
          onDrop={onDrop}
          className={`border rounded-xl p-4 flex justify-between items-start gap-4 ${
            dragging ? "border-foreground" : "border-gray-600"
          }`}
        >
          <div>
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleZipUpload}
              accept=".zip,application/zip,application/x-zip-compressed"
              className="mb-2"
            />

            {errorMessage && (
              <div className="text-red-400 mt-2">{errorMessage}</div>
            )}

            {isLoading ? (
              <div className="mt-2">Unzipping and parsing...</div>
            ) : (
              films.length > 0 && (
                <p className="mt-2">Found {films.length} movies</p>
              )
            )}

            {isImporting && (
              <div className="mt-2 text-sm text-muted-foreground">
                Importing {progress.processed} / {progress.total} movies...
              </div>
            )}

            {progress.done && (
              <div className="text-green-400 mt-2">
                Import complete! Imported {progress.imported} entries
                {progress.errors > 0 ? ` (${progress.errors} unmatched)` : ""}.
              </div>
            )}
          </div>

          <button
            type="submit"
            className="p-2 bg-secondary rounded-md text-sm md:text-base font-bold disabled:opacity-50"
            disabled={!canSubmit}
          >
            {isImporting ? "Submitting..." : "Submit Data"}
          </button>
        </form>
      </div>

      <div>
        <h2 className="pb-2">Import Starduzt CSV (yet to be made)</h2>
        <form className="border border-foreground rounded-xl p-4" />
      </div>
    </div>
  );
}