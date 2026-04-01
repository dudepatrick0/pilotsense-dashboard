"use client";

import { useCallback, useState, useRef } from "react";
import clsx from "clsx";

interface CSVUploaderProps {
  onFileLoaded: (content: string, filename: string) => void;
}

export function CSVUploader({ onFileLoaded }: CSVUploaderProps) {
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    (file: File) => {
      if (!file.name.endsWith(".csv")) {
        alert("Please upload a CSV file.");
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        onFileLoaded(text, file.name);
      };
      reader.readAsText(file);
    },
    [onFileLoaded]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
      className={clsx(
        "border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-200",
        dragging
          ? "border-ps-cyan bg-ps-cyan/5"
          : "border-ps-border hover:border-ps-cyan/30 hover:bg-ps-card-elevated/50"
      )}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
      />

      <svg
        className={clsx(
          "w-12 h-12 mx-auto mb-4 transition-colors",
          dragging ? "text-ps-cyan" : "text-ps-text-secondary/30"
        )}
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
        />
      </svg>

      <p className="text-ps-text font-medium mb-1">
        {dragging ? "Drop CSV file here" : "Upload Schedule CSV"}
      </p>
      <p className="text-sm text-ps-text-secondary">
        Drag and drop or click to browse
      </p>
      <p className="text-xs text-ps-text-secondary/50 mt-2">
        Supports Flight School and Airline formats
      </p>
    </div>
  );
}
