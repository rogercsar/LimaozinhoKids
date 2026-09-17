'use client';

import { useState } from 'react';
import { Loader2, Eye, EyeOff } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useFeedback } from '@/components/ui/FeedbackModal';

export default function Home() {
  const { toast, alert: showAlert } = useFeedback();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        console.error('Supabase auth error:', error);
        if (error.message?.includes('Database error') || error.status === 500) {
          await showAlert({
            title: 'Erro de Autenticação',
            message: 'Erro no banco de autenticação (500). Certifique-se de que o usuário existe no painel do Supabase.',
            type: 'error'
          });
        } else if (error.message?.includes('Invalid login credentials')) {
          toast.error('Email ou senha incorretos. Verifique suas credenciais.');
        } else {
          toast.error('Erro ao entrar: ' + error.message);
        }
        setLoading(false);
      } else {
        router.push('/dashboard');
      }
    } catch (err: any) {
      toast.error('Erro inesperado: ' + err.message);
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/dashboard/reset-password`,
      });

      if (error) {
        toast.error('Erro ao enviar link: ' + error.message);
      } else {
        toast.success('Link de recuperação enviado para seu e-mail!');
        setIsForgotPassword(false);
      }
    } catch (err: any) {
      toast.error('Erro inesperado: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 bg-neutral-50">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-xl border border-neutral-100">
        <div className="text-center mb-8 flex flex-col items-center">
          <img src="/logo.png" alt="Logo Limãozinho Kids" className="w-16 h-16 object-contain rounded-2xl mb-3.5 shadow-sm border border-neutral-100" />
          <h1 className="text-xl font-black uppercase tracking-tight text-neutral-900">Limãozinho Kids</h1>
          <p className="text-neutral-500 text-xs font-medium tracking-wide">Plataforma de Gestão Integrada</p>
        </div>

        {isForgotPassword ? (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <p className="text-sm text-neutral-600 mb-4 text-center">
              Digite seu e-mail abaixo e enviaremos um link para redefinir sua senha.
            </p>
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">E-mail</label>
              <input
                type="email"
                required
                className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#65B32E] text-neutral-900"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-neutral-900 text-white py-2.5 rounded-lg hover:bg-neutral-800 transition-colors flex items-center justify-center gap-2 font-bold text-sm"
            >
              {loading && <Loader2 className="animate-spin w-4 h-4" />}
              Enviar link de recuperação
            </button>
            <button
              type="button"
              onClick={() => setIsForgotPassword(false)}
              className="w-full text-sm font-medium text-neutral-500 hover:text-neutral-900 transition-colors mt-2"
            >
              Voltar para o login
            </button>
          </form>
        ) : (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">E-mail</label>
              <input
                type="email"
                required
                className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#65B32E] text-neutral-900"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-sm font-medium text-neutral-700">Senha</label>
                <button
                  type="button"
                  onClick={() => setIsForgotPassword(true)}
                  className="text-xs font-semibold text-[#65B32E] hover:underline"
                >
                  Esqueci minha senha
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  className="w-full px-3 py-2 pr-10 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#65B32E] text-neutral-900"
                  placeholder="******"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 focus:outline-none p-1"
                  aria-label={showPassword ? "Ocultar senha" : "Exibir senha"}
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#65B32E] hover:bg-[#529324] text-white py-3 rounded-lg font-black text-sm uppercase tracking-wider transition-colors flex items-center justify-center gap-2 shadow-md active:scale-95"
            >
              {loading && <Loader2 className="animate-spin w-4 h-4" />}
              Entrar
            </button>
          </form>
        )}
      </div>
    </main>
  );

}
