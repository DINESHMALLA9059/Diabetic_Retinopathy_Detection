import { useState, useRef, DragEvent, ChangeEvent } from "react";
import { predictImage, PredictionResponse } from "../services/api";
import PredictionResult from "../PredictionResult";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/bmp", "image/tiff"];

interface ImageUploadProps {
  backendOnline: boolean | null;
}

function ImageUpload({ backendOnline }: ImageUploadProps) {
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<PredictionResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError("Invalid file type. Please upload JPEG, PNG, BMP, or TIFF.");
      setTimeout(() => setError(null), 4000);
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      setError("File too large. Maximum size is 50MB.");
      setTimeout(() => setError(null), 4000);
      return;
    }

    setImage(file);
    setPreview(URL.createObjectURL(file));
    setResult(null);
    setError(null);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handlePredict = async () => {
    if (!image) return;

    setLoading(true);
    setError(null);
    setResult(null);
    setUploadProgress(0);

    try {
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 90) clearInterval(progressInterval);
          return Math.min(prev + Math.random() * 25, 90);
        });
      }, 200);

      const data = await predictImage(image);

      clearInterval(progressInterval);
      setUploadProgress(100);

      setTimeout(() => {
        setResult(data);
        setUploadProgress(0);
      }, 300);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Prediction failed. Please try again."
      );
      setUploadProgress(0);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setImage(null);
    setPreview(null);
    setResult(null);
    setError(null);
    setUploadProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="space-y-6">
      {/* Upload Zone */}
      <div
        className={`
          relative rounded-2xl border transition-all duration-300 cursor-pointer group overflow-hidden
          ${dragOver
            ? "border-emerald-500/50 bg-emerald-500/5"
            : preview && !result
            ? "border-zinc-700/60 bg-zinc-900/40"
            : "border-zinc-800 bg-zinc-900/40 hover:border-zinc-700 hover:bg-zinc-800/40"
          }
        `}
        onClick={() => !preview && fileInputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
      >
        {/* Gradient border effect on hover */}
        {!preview && (
          <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 gradient-border pointer-events-none" />
        )}

        {preview && !result ? (
          /* Image Preview State */
          <div className="p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row items-center gap-6">
              {/* Preview Image */}
              <div className="relative shrink-0">
                <div className="absolute -inset-2 bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 rounded-2xl blur-xl" />
                <img
                  src={preview}
                  alt="Retinal scan preview"
                  className="relative h-48 w-48 sm:h-40 sm:w-40 rounded-xl object-cover ring-1 ring-zinc-700/50"
                />
              </div>

              {/* File Info + Actions */}
              <div className="flex-1 text-center sm:text-left space-y-4 min-w-0">
                <div>
                  <p className="text-sm font-medium text-zinc-200 truncate">
                    {image?.name}
                  </p>
                  <p className="text-xs text-zinc-500 mt-1">
                    {(image!.size / 1024).toFixed(0)} KB
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-2">
                  {/* ANALYZE BUTTON */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePredict();
                    }}
                    disabled={loading || !backendOnline}
                    className="
                      relative inline-flex items-center justify-center gap-2 px-6 py-2.5
                      bg-gradient-to-r from-emerald-600 to-teal-600
                      text-white text-sm font-semibold rounded-xl
                      hover:from-emerald-500 hover:to-teal-500
                      disabled:opacity-40 disabled:cursor-not-allowed
                      transition-all duration-200 active:scale-[0.98]
                      shadow-lg shadow-emerald-500/20
                    "
                  >
                    {loading ? (
                      <>
                        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                        </svg>
                        Analyze Image
                      </>
                    )}
                  </button>

                  {/* Change / Reset */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleReset();
                    }}
                    disabled={loading}
                    className="
                      inline-flex items-center justify-center gap-2 px-4 py-2.5
                      text-zinc-400 text-sm font-medium rounded-xl
                      border border-zinc-700/60 hover:bg-zinc-800 hover:text-zinc-300
                      disabled:opacity-40 transition-all duration-200
                    "
                  >
                    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                      <path d="M3 3v5h5" />
                    </svg>
                    Change
                  </button>
                </div>

                {!backendOnline && backendOnline !== null && (
                  <p className="text-xs text-red-400/80">
                    Backend is offline. Start the server to analyze.
                  </p>
                )}
              </div>
            </div>

            {/* Progress Bar */}
            {loading && uploadProgress > 0 && (
              <div className="mt-6 animate-fade-in">
                <div className="flex items-center justify-between mb-1.5">
                  <p className="text-xs font-medium text-zinc-500">Processing image...</p>
                  <p className="text-xs font-mono font-semibold text-emerald-400">{Math.round(uploadProgress)}%</p>
                </div>
                <div className="h-1 w-full rounded-full bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        ) : !result ? (
          /* Empty Upload State */
          <div className="p-10 sm:p-14 text-center">
            <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-800/80 border border-zinc-700/50 mb-4 group-hover:border-zinc-600/50 transition-colors">
              <svg className="h-6 w-6 text-zinc-400 group-hover:text-zinc-300 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            </div>
            <p className="text-sm font-medium text-zinc-300">
              Drop retinal image here or click to upload
            </p>
            <p className="mt-1.5 text-xs text-zinc-600">
              JPEG, PNG, BMP, TIFF up to 50MB
            </p>
          </div>
        ) : null}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      {/* Error Message */}
      {error && (
        <div className="animate-scale-in rounded-xl border border-red-500/20 bg-red-500/5 p-4">
          <div className="flex items-start gap-3">
            <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-500/10 mt-0.5">
              <svg className="h-3 w-3 text-red-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </div>
            <p className="text-sm text-red-300/90">{error}</p>
          </div>
        </div>
      )}

      {/* Result */}
      {result && (
        <div className="space-y-4 animate-slide-up">
          <PredictionResult result={result} />

          {/* New Analysis Button */}
          <div className="flex justify-center pt-2">
            <button
              onClick={handleReset}
              className="
                inline-flex items-center gap-2 px-5 py-2.5
                text-zinc-400 text-sm font-medium rounded-xl
                border border-zinc-800 hover:bg-zinc-800/60 hover:text-zinc-300
                transition-all duration-200
              "
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              New Analysis
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default ImageUpload;
