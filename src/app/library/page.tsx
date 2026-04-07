"use client";

import { useEffect, useState } from "react";
import { createClientComponentClient } from "@/lib/supabase-client";
import { FileText, ImageIcon, Trash2, Download, Search, Navigation, Wind } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

interface StorageFile {
    name: string;
    id: string;
    created_at: string;
    metadata: {
        size: number;
        mimetype: string;
    };
}

export default function LibraryPage() {
    const supabase = createClientComponentClient();
    const [files, setFiles] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const loadFiles = async () => {
        setIsLoading(true);
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { data, error } = await supabase.storage
                .from("study-files")
                .list(user.id, {
                    limit: 100,
                    offset: 0,
                    sortBy: { column: "created_at", order: "desc" },
                });

            if (error) throw error;
            setFiles(data || []);
        } catch (error: any) {
            toast.error("Erro ao carregar arquivos.");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadFiles();
    }, []);

    const deleteFile = async (fileName: string) => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { error } = await supabase.storage
                .from("study-files")
                .remove([`${user.id}/${fileName}`]);

            if (error) throw error;
            toast.success("Arquivo removido.");
            loadFiles();
        } catch (error: any) {
            toast.error("Erro ao remover arquivo.");
        }
    };

    const getPublicUrl = async (fileName: string) => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return "";
        const { data } = supabase.storage.from("study-files").getPublicUrl(`${user.id}/${fileName}`);
        return data.publicUrl;
    };

    return (
        <div className="space-y-10 pb-20 max-w-6xl mx-auto">
            <header className="flex items-center justify-between bg-white/40 backdrop-blur-3xl p-8 rounded-[2.5rem] border-[0.5px] border-text-primary/10 shadow-2xl">
                <div className="flex items-center gap-6">
                    <div className="w-16 h-16 bg-text-primary rounded-3xl flex items-center justify-center text-bg-primary shadow-2xl">
                        <Navigation className="w-8 h-8 rotate-45" />
                    </div>
                    <div>
                        <h1 className="text-4xl font-study font-bold text-text-primary tracking-tighter">Meus Arquivos</h1>
                        <p className="text-text-auxiliary text-sm font-medium mt-1">Sua base de conhecimento unificada.</p>
                    </div>
                </div>
                <div className="hidden md:flex items-center gap-2 bg-text-primary/5 px-6 py-3 rounded-full border border-text-primary/5 text-text-auxiliary">
                    <Search className="w-4 h-4" />
                    <input type="text" placeholder="Buscar arquivado..." className="bg-transparent border-none focus:ring-0 text-sm font-medium placeholder:text-text-auxiliary/40" />
                </div>
            </header>

            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-40 glass-card skeleton rounded-[2rem]" />
                    ))}
                </div>
            ) : files.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-40 bg-white/20 backdrop-blur-xl rounded-[3rem] border border-dashed border-text-primary/10 text-center">
                    <div className="w-20 h-20 bg-text-primary/5 rounded-[2rem] flex items-center justify-center mb-6">
                        <Wind className="w-10 h-10 text-text-primary/20 animate-pulse" />
                    </div>
                    <h3 className="text-2xl font-study font-bold text-text-primary">Vazio por aqui.</h3>
                    <p className="text-sm text-text-auxiliary mt-2">Que tal subir seu primeiro arquivo no Início?</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <AnimatePresence>
                        {files.map((file) => (
                            <motion.div 
                                key={file.id} 
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="glass-card p-6 flex items-start justify-between group"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-text-primary/5 rounded-2xl flex items-center justify-center text-text-primary group-hover:bg-text-primary group-hover:text-bg-primary transition-all duration-300">
                                        {file.metadata?.mimetype?.includes("image") ? <ImageIcon className="w-6 h-6" /> : <FileText className="w-6 h-6" />}
                                    </div>
                                    <div className="overflow-hidden">
                                        <h4 className="font-bold text-sm text-text-primary truncate w-32">{file.name}</h4>
                                        <p className="text-[10px] text-text-auxiliary uppercase tracking-widest font-black mt-0.5">
                                            {(file.metadata?.size / 1024 / 1024).toFixed(2)} MB • {new Date(file.created_at).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex gap-1">
                                    <button 
                                        onClick={async () => {
                                            const url = await getPublicUrl(file.name);
                                            window.open(url, '_blank');
                                        }}
                                        className="p-3 text-text-auxiliary hover:text-text-primary hover:bg-bg-secondary rounded-xl transition-all"
                                    >
                                        <Download className="w-4 h-4" />
                                    </button>
                                    <button 
                                        onClick={() => deleteFile(file.name)}
                                        className="p-3 text-text-auxiliary hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
}
