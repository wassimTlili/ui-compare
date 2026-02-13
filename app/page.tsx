"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Zap, LogOut } from "lucide-react";
import ImageDropzone from "@/components/ImageDropzone";
import AnalysisReport from "@/components/AnalysisReport";
import { ThemeToggle } from "@/components/ThemeToggle";
import type { AnalysisResult } from "@/lib/types";

export default function HomePage() {
  const router = useRouter();
  const [figmaFile, setFigmaFile] = useState<File | null>(null);
  const [figmaPreview, setFigmaPreview] = useState<string | null>(null);
  const [actualFile, setActualFile] = useState<File | null>(null);
  const [actualPreview, setActualPreview] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const createPreview = (file: File): string => URL.createObjectURL(file);

  const handleFigmaSelect = useCallback((file: File) => {
    setFigmaFile(file);
    setFigmaPreview(createPreview(file));
    setAnalysis(null);
    setError(null);
  }, []);

  const handleActualSelect = useCallback((file: File) => {
    setActualFile(file);
    setActualPreview(createPreview(file));
    setAnalysis(null);
    setError(null);
  }, []);

  const clearFigma = useCallback(() => {
    setFigmaFile(null);
    setFigmaPreview(null);
    setAnalysis(null);
  }, []);

  const clearActual = useCallback(() => {
    setActualFile(null);
    setActualPreview(null);
    setAnalysis(null);
  }, []);

  const handleAnalyze = async () => {
    if (!figmaFile || !actualFile) return;

    setLoading(true);
    setError(null);
    setAnalysis(null);

    try {
      const formData = new FormData();
      formData.append("figmaImage", figmaFile);
      formData.append("actualImage", actualFile);

      const res = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Analysis failed");
      }

      setAnalysis(data.analysis);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Something went wrong";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const canAnalyze = figmaFile && actualFile && !loading;

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } catch (err) {
      console.error("Logout error:", err);
      setLoggingOut(false);
    }
  };

  return (
    <div className="app-container">
      {/* ─── Theme Toggle & Logout ──────────────────────────────────── */}
      <div className="theme-toggle-wrapper">
        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="logout-btn"
          title="Logout"
        >
          <LogOut size={18} />
        </button>
        <ThemeToggle />
      </div>

      {/* ─── Hero ──────────────────────────────────────────── */}
      <header className="hero">
        <div className="hero-badge">AI-Powered Visual QA</div>
        <h1 className="hero-title">
          UI Compare<span className="hero-dot">.</span>
        </h1>
        <p className="hero-description">
          Upload your Figma design and actual screenshot to get a professional,
          AI-powered visual comparison audit with compatibility scoring and
          downloadable PDF reports.
        </p>
      </header>

      {/* ─── Upload Section ────────────────────────────────── */}
      <section className="upload-section">
        <div className="upload-grid">
          <ImageDropzone
            label="Figma Design (Reference)"
            file={figmaFile}
            preview={figmaPreview}
            onFileSelect={handleFigmaSelect}
            onClear={clearFigma}
          />
          <div className="upload-divider">
            <span>VS</span>
          </div>
          <ImageDropzone
            label="Actual Screenshot"
            file={actualFile}
            preview={actualPreview}
            onFileSelect={handleActualSelect}
            onClear={clearActual}
          />
        </div>

        <button
          className="btn btn-primary analyze-btn"
          onClick={handleAnalyze}
          disabled={!canAnalyze}
        >
          {loading ? (
            <>
              <Loader2 size={20} className="spin" />
              Analyzing with AI…
            </>
          ) : (
            <>
              <Zap size={20} />
              Run Visual Comparison
            </>
          )}
        </button>
      </section>

      {/* ─── Error ─────────────────────────────────────────── */}
      {error && (
        <div className="error-banner">
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* ─── Loading Skeleton ──────────────────────────────── */}
      {loading && (
        <div className="skeleton-container">
          <div className="skeleton skeleton-lg" />
          <div className="skeleton-grid">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="skeleton skeleton-card" />
            ))}
          </div>
        </div>
      )}

      {/* ─── Report ────────────────────────────────────────── */}
      {analysis && <AnalysisReport analysis={analysis} />}
    </div>
  );
}
