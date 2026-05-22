"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, File, X, CheckCircle2, AlertCircle, FileType, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { isDemoMode, sleep } from "@/lib/utils";

export default function ReportUploadPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const selectedFile = acceptedFiles[0];
      if (selectedFile.size > 20 * 1024 * 1024) {
        toast.error("File is too large. Maximum size is 20MB.");
        return;
      }
      setFile(selectedFile);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "image/jpeg": [".jpeg", ".jpg"],
      "image/png": [".png"],
    },
    maxFiles: 1,
  });

  const handleUpload = async () => {
    if (!file) return;

    setIsUploading(true);
    setProgress(0);

    try {
      if (isDemoMode()) {
        // Simulate progress
        for (let i = 0; i <= 100; i += 10) {
          setProgress(i);
          await sleep(200);
        }
        toast.success("Report uploaded successfully!");
        router.push("/dashboard/reports");
        return;
      }

      // Real upload flow would go here (get signed URL, PUT file, etc.)
      toast.success("Feature coming soon. Please use Demo Mode.");
    } catch (error) {
      toast.error("Upload failed. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-navy-900 dark:text-white">
          Upload Lab Report
        </h1>
        <p className="text-muted-foreground mt-2">
          Upload your blood test, lipid panel, or other lab results for instant AI analysis.
        </p>
      </div>

      <Card className="glass-card border-border/50 p-8">
        {!file ? (
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all duration-200
              ${isDragActive ? "border-brand-500 bg-brand-50 dark:bg-brand-900/20" : "border-border hover:border-brand-300 hover:bg-muted/50"}
            `}
          >
            <input {...getInputProps()} />
            <div className="w-16 h-16 rounded-full bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center mx-auto mb-6">
              <Upload className="w-8 h-8 text-brand-600 dark:text-brand-400" />
            </div>
            <h3 className="text-xl font-semibold mb-2">
              {isDragActive ? "Drop file here" : "Click or drag file to upload"}
            </h3>
            <p className="text-sm text-muted-foreground mb-6">
              Supported formats: PDF, JPG, PNG (Max 20MB)
            </p>
            <Button variant="secondary" className="pointer-events-none">
              Browse Files
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center p-4 border border-border rounded-lg bg-card/50">
              <div className="w-12 h-12 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mr-4 shrink-0">
                <FileType className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{file.name}</p>
                <p className="text-xs text-muted-foreground">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
              </div>
              {!isUploading && (
                <Button variant="ghost" size="icon" onClick={() => setFile(null)} className="text-muted-foreground hover:text-destructive shrink-0">
                  <X className="w-4 h-4" />
                </Button>
              )}
            </div>

            {isUploading && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Uploading & Extracting data...</span>
                  <span className="font-medium">{progress}%</span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>
            )}

            <div className="flex gap-4 justify-end pt-4 border-t border-border">
              <Button variant="outline" onClick={() => setFile(null)} disabled={isUploading}>
                Cancel
              </Button>
              <Button 
                onClick={handleUpload} 
                disabled={isUploading}
                className="bg-brand-600 hover:bg-brand-700 text-white"
              >
                {isUploading ? "Processing..." : "Process Report"}
              </Button>
            </div>
          </div>
        )}
      </Card>

      <div className="grid sm:grid-cols-3 gap-6 pt-8">
        <div className="flex gap-3">
          <CheckCircle2 className="w-5 h-5 text-brand-500 shrink-0" />
          <div>
            <h4 className="font-medium text-sm">HIPAA-Aware</h4>
            <p className="text-xs text-muted-foreground">End-to-end encryption</p>
          </div>
        </div>
        <div className="flex gap-3">
          <CheckCircle2 className="w-5 h-5 text-brand-500 shrink-0" />
          <div>
            <h4 className="font-medium text-sm">Smart OCR</h4>
            <p className="text-xs text-muted-foreground">Extracts 100+ parameters</p>
          </div>
        </div>
        <div className="flex gap-3">
          <CheckCircle2 className="w-5 h-5 text-brand-500 shrink-0" />
          <div>
            <h4 className="font-medium text-sm">Instant Analysis</h4>
            <p className="text-xs text-muted-foreground">AI-powered insights</p>
          </div>
        </div>
      </div>
    </div>
  );
}
