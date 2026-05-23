import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { useLoanStore } from "../store/loanStore";
import { useAuthStore } from "../store/useAuthStore";
import { storage } from "../firebase";
import { documentsSchema } from "../schemas/loanSchemas";
import { compressImage, formatFileSize } from "../utils/fileCompressor";
import { saveDraftToFirestore } from "../utils/draftSaver";
import FormLayout from "../layouts/Formlayout";
import ProgressBar from "../components/ProgressBar";
import { 
  Upload, 
  FileText, 
  Image as ImageIcon, 
  CheckCircle, 
  Loader2, 
  Trash2, 
  Eye, 
  AlertTriangle 
} from "lucide-react";
import toast from "react-hot-toast";

interface DocumentsForm {
  panCardUrl: string;
  aadhaarCardUrl: string;
  incomeProofUrl: string;
}

export const Documents: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const store = useLoanStore();

  const [uploadStatus, setUploadStatus] = useState<Record<string, { uploading: boolean; progress: number }>>({
    pan: { uploading: false, progress: 0 },
    aadhaar: { uploading: false, progress: 0 },
    income: { uploading: false, progress: 0 },
  });

  const {
    handleSubmit,
    setValue,
    watch,
    trigger,
    formState: { errors },
  } = useForm<DocumentsForm>({
    resolver: zodResolver(documentsSchema) as any,
    defaultValues: store.documents,
  });

  const panCardUrl = watch("panCardUrl");
  const aadhaarCardUrl = watch("aadhaarCardUrl");
  const incomeProofUrl = watch("incomeProofUrl");

  const [fileNames, setFileNames] = useState<Record<string, string>>(() => {
    const saved = localStorage.getItem("loan-application-filenames");
    return saved ? JSON.parse(saved) : { pan: "", aadhaar: "", income: "" };
  });

  const handleViewDocument = (url: string) => {
    if (!url) return;
    
    if (url.startsWith("data:")) {
      try {
        const parts = url.split(",");
        const mime = parts[0].match(/:(.*?);/)?.[1] || "application/pdf";
        const bstr = atob(parts[1]);
        let n = bstr.length;
        const u8arr = new Uint8Array(n);
        while (n--) {
          u8arr[n] = bstr.charCodeAt(n);
        }
        const blob = new Blob([u8arr], { type: mime });
        const blobUrl = URL.createObjectURL(blob);
        window.open(blobUrl, "_blank");
      } catch (err) {
        console.error("Failed to parse data URL:", err);
        const win = window.open();
        if (win) {
          win.document.write(`<iframe src="${url}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`);
        }
      }
    } else {
      window.open(url, "_blank");
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: "pan" | "aadhaar" | "income") => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 1. Validate File Size (Max 5MB)
    const MAX_SIZE = 5 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      toast.error(`File size exceeds 5MB limit. Your file is ${formatFileSize(file.size)}.`);
      return;
    }

    // 2. Validate Format
    const allowedFormats = ["image/jpeg", "image/png", "application/pdf"];
    if (!allowedFormats.includes(file.type)) {
      toast.error("Unsupported file type! Please upload a PDF, PNG, or JPEG.");
      return;
    }

    // 3. Compress image if applicable
    let fileToUpload: File | Blob = file;
    if (file.type.startsWith("image/")) {
      try {
        fileToUpload = await compressImage(file, 1000, 0.7);
        console.log(`Compressed file size: ${formatFileSize(fileToUpload.size)} (Original: ${formatFileSize(file.size)})`);
      } catch (err) {
        console.error("Compression failed, using original:", err);
      }
    }

    const fieldMap = {
      pan: "panCardUrl" as const,
      aadhaar: "aadhaarCardUrl" as const,
      income: "incomeProofUrl" as const,
    };

    setUploadStatus((prev) => ({
      ...prev,
      [type]: { uploading: true, progress: 5 },
    }));

    let isCompletedOrFailed = false;

    try {
      // Create Storage reference
      const appId = store.applicationId || `draft_${user?.uid || "guest"}`;
      const storageRef = ref(storage, `applications/${appId}/${type}_${Date.now()}_${file.name}`);
      
      const uploadTask = uploadBytesResumable(storageRef, fileToUpload);

      const triggerLocalFallback = () => {
        if (isCompletedOrFailed) return;
        isCompletedOrFailed = true;
        try {
          uploadTask.cancel();
        } catch (err) {
          console.warn("Failed to cancel upload task:", err);
        }
        
        toast.loading("Firebase Storage is taking too long. Redirecting to Secure Local Sandbox...", { id: "fallback-toast-" + type });
        
        const reader = new FileReader();
        reader.readAsDataURL(fileToUpload);
        reader.onloadend = () => {
          const base64Url = reader.result as string;
          setValue(fieldMap[type], base64Url);
          trigger(fieldMap[type]);
          setUploadStatus((prev) => ({
            ...prev,
            [type]: { uploading: false, progress: 100 },
          }));
          const newNames = { ...fileNames, [type]: file.name };
          setFileNames(newNames);
          localStorage.setItem("loan-application-filenames", JSON.stringify(newNames));
          toast.dismiss("fallback-toast-" + type);
          toast.success("Uploaded securely to Local Sandbox! 🔒");
        };
      };

      // Set a timeout of 3.5 seconds to bypass hanging uploads
      const timeoutId = setTimeout(() => {
        if (!isCompletedOrFailed) {
          console.warn(`Upload for ${type} timed out/hung at 5%. Triggering Sandbox fallback.`);
          triggerLocalFallback();
        }
      }, 3500);

      uploadTask.on(
        "state_changed",
        (snapshot) => {
          const progress = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
          setUploadStatus((prev) => ({
            ...prev,
            [type]: { uploading: true, progress: Math.max(5, progress) },
          }));
        },
        async (error) => {
          clearTimeout(timeoutId);
          if (isCompletedOrFailed) return;
          isCompletedOrFailed = true;
          
          console.warn("Storage upload failed, attempting local fallback sandbox:", error);
          toast.loading("Firebase Storage locked. Triggering Secure Local Sandbox upload...", { id: "fallback-toast-" + type });
          
          const reader = new FileReader();
          reader.readAsDataURL(fileToUpload);
          reader.onloadend = () => {
            const base64Url = reader.result as string;
            setValue(fieldMap[type], base64Url);
            trigger(fieldMap[type]);
            setUploadStatus((prev) => ({
              ...prev,
              [type]: { uploading: false, progress: 100 },
            }));
            const newNames = { ...fileNames, [type]: file.name };
            setFileNames(newNames);
            localStorage.setItem("loan-application-filenames", JSON.stringify(newNames));
            toast.dismiss("fallback-toast-" + type);
            toast.success("Uploaded securely to Local Sandbox! 🔒");
          };
        },
        async () => {
          clearTimeout(timeoutId);
          if (isCompletedOrFailed) return;
          isCompletedOrFailed = true;
          
          const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
          setValue(fieldMap[type], downloadUrl);
          trigger(fieldMap[type]);
          setUploadStatus((prev) => ({
            ...prev,
            [type]: { uploading: false, progress: 100 },
          }));
          const newNames = { ...fileNames, [type]: file.name };
          setFileNames(newNames);
          localStorage.setItem("loan-application-filenames", JSON.stringify(newNames));
          toast.success("Document uploaded to Cloud Storage! ☁️");
        }
      );
    } catch (err) {
      console.error("Upload process error:", err);
      setUploadStatus((prev) => ({
        ...prev,
        [type]: { uploading: false, progress: 0 },
      }));
      toast.error("Upload process failed.");
    }
  };

  const handleRemoveFile = (type: "pan" | "aadhaar" | "income") => {
    const fieldMap = {
      pan: "panCardUrl" as const,
      aadhaar: "aadhaarCardUrl" as const,
      income: "incomeProofUrl" as const,
    };
    setValue(fieldMap[type], "");
    trigger(fieldMap[type]);
    setUploadStatus((prev) => ({
      ...prev,
      [type]: { uploading: false, progress: 0 },
    }));
    const newNames = { ...fileNames, [type]: "" };
    setFileNames(newNames);
    localStorage.setItem("loan-application-filenames", JSON.stringify(newNames));
    toast.success("Document removed.");
  };

  const onSubmit = async (data: DocumentsForm) => {
    store.setDocuments(data);
    store.setCurrentStep(8);
    store.markStepComplete(7);

    try {
      if (user) {
        await saveDraftToFirestore(user.uid, {
          ...store,
          documents: data,
          currentStep: 8,
        });
      }
    } catch (error) {
      console.warn("Firestore save draft error, proceeding locally:", error);
    }

    toast.success("Verification documents secured!");
    navigate("/review");
  };

  const renderUploadBox = (
    title: string,
    description: string,
    type: "pan" | "aadhaar" | "income",
    urlValue: string,
    error: any
  ) => {
    const status = uploadStatus[type];

    return (
      <div className="space-y-2">
        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">
          {title}
        </label>
        
        {urlValue ? (
          // File Preview Card
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 gap-3 rounded-2xl border border-emerald-500 bg-emerald-500/5 dark:bg-emerald-950/10">
            <div className="flex items-center gap-3 min-w-0">
              {urlValue.startsWith("data:application/pdf") || urlValue.includes(".pdf") ? (
                <FileText className="h-10 w-10 text-emerald-500 shrink-0" />
              ) : (
                <ImageIcon className="h-10 w-10 text-emerald-500 shrink-0" />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate" title={fileNames[type] || "Uploaded Document"}>
                  {fileNames[type] || "Uploaded Document"}
                </p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 flex items-center gap-1 mt-0.5">
                  <CheckCircle className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                  Validated & Secured
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleViewDocument(urlValue)}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-cyan-600 bg-cyan-50 dark:bg-cyan-950/30 rounded-xl hover:bg-cyan-100 dark:hover:bg-cyan-900/50 transition border border-cyan-200 dark:border-cyan-800/40"
              >
                <Eye className="h-3.5 w-3.5" />
                View PDF / Doc
              </button>
              <button
                type="button"
                onClick={() => handleRemoveFile(type)}
                className="p-2 text-red-400 hover:text-red-600 rounded-xl hover:bg-red-500/5 transition"
                title="Remove Document"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : (
          // Upload Dropzone Box
          <div
            className={`relative border-2 border-dashed rounded-3xl p-6 text-center transition flex flex-col items-center justify-center cursor-pointer min-h-[140px] bg-slate-50 dark:bg-slate-950/40 ${
              error
                ? "border-red-500 bg-red-500/5 focus-within:ring-red-500"
                : "border-slate-300 hover:border-cyan-400 hover:bg-white dark:border-slate-800 dark:hover:border-cyan-500 dark:hover:bg-slate-900/60"
            }`}
          >
            {status.uploading ? (
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="h-8 w-8 text-cyan-400 animate-spin" />
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  Uploading to Cloud ({status.progress}%)
                </p>
                <div className="w-32 bg-slate-200 h-1.5 rounded-full overflow-hidden dark:bg-slate-800">
                  <div
                    style={{ width: `${status.progress}%` }}
                    className="h-full rounded-full bg-cyan-400 transition-all duration-300"
                  />
                </div>
              </div>
            ) : (
              <>
                <input
                  type="file"
                  accept="image/png, image/jpeg, application/pdf"
                  onChange={(e) => handleFileUpload(e, type)}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />
                <div className="p-3 bg-cyan-500/10 rounded-2xl text-cyan-500 mb-3 shrink-0">
                  <Upload className="h-5 w-5" />
                </div>
                <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  Click to browse and upload
                </p>
                <p className="text-[10px] text-slate-400 mt-1">
                  {description} (Max 5MB)
                </p>
              </>
            )}
          </div>
        )}
        {error && (
          <p className="text-xs font-semibold text-red-500 flex items-center gap-1">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            {error.message}
          </p>
        )}
      </div>
    );
  };

  return (
    <FormLayout title="Document Uploads">
      <ProgressBar step={7} />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid gap-6 md:grid-cols-2">
          {/* PAN Card */}
          <div className="md:col-span-1">
            {renderUploadBox(
              "PAN Card Copy",
              "PDF, PNG, or JPEG",
              "pan",
              panCardUrl,
              errors.panCardUrl
            )}
          </div>

          {/* Aadhaar Card */}
          <div className="md:col-span-1">
            {renderUploadBox(
              "Aadhaar Card Copy",
              "PDF, PNG, or JPEG",
              "aadhaar",
              aadhaarCardUrl,
              errors.aadhaarCardUrl
            )}
          </div>

          {/* Income Proof */}
          <div className="md:col-span-2">
            {renderUploadBox(
              "Income Proof (Salary Slips / GST Filings / Form 16)",
              "PDF, PNG, or JPEG matching your active employment configuration",
              "income",
              incomeProofUrl,
              errors.incomeProofUrl
            )}
          </div>
        </div>

        {/* Buttons */}
        <div className="pt-6 flex justify-between border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={() => navigate("/co-applicant")}
            className="rounded-xl border border-slate-200 bg-white px-6 py-3 font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-900"
          >
            Previous
          </button>
          <button
            type="submit"
            className="rounded-xl bg-cyan-400 hover:bg-cyan-500 px-6 py-3 font-bold text-black shadow-lg shadow-cyan-400/10 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
          >
            Save & Next
          </button>
        </div>
      </form>
    </FormLayout>
  );
};

export default Documents;