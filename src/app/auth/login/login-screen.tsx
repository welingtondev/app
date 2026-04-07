"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2, Mail, Lock, ChevronRight } from "lucide-react";
import { signInWithGoogle } from "@/app/auth/actions";
import { AuthShell } from "@/components/auth-shell";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const supabase = createClient();

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    router.push("/dashboard");
  };

  const handleGoogleLogin = async () => {
    setError("");
    try {
      await signInWithGoogle();
    } catch {
      setError("Não consegui iniciar o login com Google.");
    }
  };

  return (
    <AuthShell
      title="Bem-vindo de volta"
      subtitle="Recupere o ritmo da sua atenção e continue de onde parou."
      footer={
        <>
          <span className="opacity-60">Não tem uma conta ainda?</span>{" "}
          <Link href="/auth/signup" className="font-bold text-blue-600 hover:underline">
            Criar agora
          </Link>
        </>
      }
    >
      <div className="space-y-6">
        <button
          type="button"
          onClick={handleGoogleLogin}
          className="w-full flex items-center justify-center gap-4 bg-white hover:bg-bg-secondary border border-text-primary/5 rounded-2xl py-4 transition-all shadow-xl shadow-text-primary/5 font-bold text-sm text-text-primary"
        >
          <img src="https://www.google.com/favicon.ico" className="w-5 h-5 filter grayscale opacity-80" alt="Google" />
          Continuar com Google
        </button>

        <div className="relative py-2">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-text-primary/10"></div>
          </div>
          <div className="relative flex justify-center text-xs font-bold uppercase tracking-widest text-text-auxiliary/40 px-4 bg-white/60">
            <span>ou use seu e-mail</span>
          </div>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          {error && (
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-red-500/10 border border-red-500/20 text-red-600 text-xs font-bold p-4 rounded-2xl text-center"
            >
              {error}
            </motion.div>
          )}

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-auxiliary opacity-70 ml-1">E-mail</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-auxiliary opacity-40" />
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="w-full bg-white/40 border border-text-primary/5 rounded-2xl pl-12 pr-5 py-4 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all font-sans text-sm font-medium"
                  placeholder="voce@exemplo.com"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-auxiliary opacity-70 ml-1">Senha</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-auxiliary opacity-40" />
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full bg-white/40 border border-text-primary/5 rounded-2xl pl-12 pr-5 py-4 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all font-sans text-sm font-medium"
                  placeholder="Sua senha secreta"
                  required
                />
              </div>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading} 
            className="w-full bg-text-primary text-bg-primary rounded-2xl py-5 font-study font-bold text-lg shadow-2xl shadow-text-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-30 disabled:scale-100 flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : "Retomar Navegação"}
            {!loading && <ChevronRight className="w-5 h-5" />}
          </button>
        </form>
      </div>
    </AuthShell>
  );
}
