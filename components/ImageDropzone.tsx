"use client";

import { useCallback, useState, useRef } from "react";
import { Upload, X, ImageIcon } from "lucide-react";

interface ImageDropzoneProps {
  label: string;
  file: File | null;
  preview: string | null;
  onFileSelect: (file: File) => void;
  onClear: () => void;
}

export default function ImageDropzone({
  label,
  file,
  preview,
  onFileSelect,
  onClear,
}: ImageDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDragIn = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragOut = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      const droppedFile = e.dataTransfer.files?.[0];
      if (droppedFile && droppedFile.type.startsWith("image/")) {
        onFileSelect(droppedFile);
      }
    },
    [onFileSelect]
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selected = e.target.files?.[0];
      if (selected) onFileSelect(selected);
    },
    [onFileSelect]
  );

  return (
    <div className="dropzone-wrapper">
      <p className="dropzone-label">{label}</p>

      {preview ? (
        <div className="dropzone-preview">
          <img src={preview} alt={label} className="dropzone-image" />
          <button
            type="button"
            onClick={onClear}
            className="dropzone-clear"
            aria-label="Remove image"
          >
            <X size={16} />
          </button>
          <div className="dropzone-filename">{file?.name}</div>
        </div>
      ) : (
        <div
          className={`dropzone ${isDragging ? "dropzone-active" : ""}`}
          onDragEnter={handleDragIn}
          onDragLeave={handleDragOut}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleChange}
          />
          <div className="dropzone-content">
            {isDragging ? (
              <Upload size={36} className="dropzone-icon active" />
            ) : (
              <ImageIcon size={36} className="dropzone-icon" />
            )}
            <p className="dropzone-text">
              {isDragging ? "Drop image here" : "Drag & drop or click to upload"}
            </p>
            <p className="dropzone-hint">PNG, JPG, WEBP up to 10MB</p>
          </div>
        </div>
      )}
    </div>
  );
}
