"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, X, CheckCircle2, Loader2, FileIcon, ImageIcon, Lock } from "lucide-react";
import { toast } from "sonner";
import { createClientComponentClient } from "@/lib/supabase-client";
import Link from "next/link";
import { motion } from "framer-motion";

interface FileUploadProps {
  onUploadComplete: (attachment: { name: string; url: string; type: string }) => void;
  isPro?: boolean;
}

export function FileUpload({ onUploadComplete, isPro = false }: FileUploadProps) {
  const supabase = createClientComponentClient();
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showGating, setShowGating] = useState(false);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    const sizeLimit = isPro ? 100 * 1024 * 1024 : 5 * 1024 * 1024; // 100MB vs 5MB

    if (file.size > sizeLimit) {
      if (!isPro) {
        setShowGating(true);
        return;
      }
      toast.error("Arquivo muito grande mesmo para o Pro (Limite 100MB).");
      return;
    }

    setIsUploading(true);
    setProgress(10);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Usuário não autenticado");

      const fileExt = file.name.split(".").pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;

      setProgress(30);
      const { data, error } = await supabase.storage
        .from("study-files")
        .upload(fileName, file, {
          upsert: true,
          cacheControl: "3600",
        });

      if (error) throw error;
      setProgress(70);

      const { data: { publicUrl } } = supabase.storage
        .from("study-files")
        .getPublicUrl(data.path);

      setProgress(100);
      onUploadComplete({
        name: file.name,
        url: publicUrl,
        type: file.type,
      });

      toast.success("Arquivo pronto para análise!");
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Falha no upload.");
    } finally {
      setTimeout(() => {
        setIsUploading(false);
        setProgress(0);
      }, 500);
    }
  }, [supabase, onUploadComplete, isPro]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".jpeg", ".jpg", ".png", ".webp"],
      "application/pdf": [".pdf"],
      "text/plain": [".txt"],
    },
    multiple: false,
    disabled: showGating
  });

  return (
    <div className="relative">
      <div 
        {...getRootProps()} 
        className={`relative group cursor-pointer border-2 border-dashed rounded-[2rem] p-8 transition-all flex flex-col items-center justify-center gap-4 ${
          isDragActive 
            ? "border-blue-600 bg-blue-50/50 scale-[1.02]" 
            : "border-text-primary/10 hover:border-blue-600/30 hover:bg-bg-secondary"
        } ${showGating ? 'opacity-30 pointer-events-none' : ''}`}
      >
        <input {...getInputProps()} />
        
        {isUploading ? (
          <div className="flex flex-col items-center gap-3">
            <div className="relative w-16 h-16 flex items-center justify-center">
              <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
              <span className="absolute text-[10px] font-bold text-blue-600">{progress}%</span>
            </div>
            <p className="text-xs font-bold text-text-auxiliary uppercase tracking-widest animate-pulse">Navegação em progresso...</p>
          </div>
        ) : progress === 100 ? (
          <div className="flex flex-col items-center gap-2 text-green-600">
            <CheckCircle2 className="w-12 h-12" />
            <p className="text-xs font-bold uppercase tracking-widest">Finalizado!</p>
          </div>
        ) : (
          <>
            <div className="w-16 h-16 bg-blue-600/10 rounded-2xl flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
              <Upload className="w-8 h-8" />
            </div>
            <div className="text-center space-y-1">
              <p className="font-study font-bold text-sm">Arraste ou clique para subir</p>
              <p className="text-[10px] text-text-auxiliary font-medium">Suporta PDF, PNG, JPG (Max {isPro ? '100MB' : '5MB'})</p>
            </div>
          </>
        )}
      </div>

      {showGating && (
        <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute inset-0 z-20 bg-white/60 backdrop-blur-xl rounded-[2rem] flex flex-col items-center justify-center p-6 text-center border border-accent/20 shadow-2xl"
        >
            <div className="w-12 h-12 bg-accent rounded-full flex items-center justify-center mb-4 text-white">
                <Lock className="w-6 h-6" />
            </div>
            <h3 className="font-study font-bold text-lg text-text-primary">Processamento Pro Exigido</h3>
            <p className="text-xs text-text-auxiliary font-medium mt-2 max-w-[200px]">Este documento excede o limite básico. Faça o upgrade para analisar arquivos de até 100MB.</p>
            <div className="flex gap-3 mt-6">
                <button onClick={() => setShowGating(false)} className="px-4 py-2 text-xs font-bold text-text-auxiliary hover:text-text-primary">Voltar</button>
                <Link href="/dashboard/billing" className="bg-text-primary text-bg-primary px-6 py-2 rounded-xl text-xs font-bold shadow-xl">
                    Ver Planos
                </Link>
            </div>
        </motion.div>
      )}
    </div>
  );
}
