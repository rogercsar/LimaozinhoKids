'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useFeedback } from '@/components/ui/FeedbackModal';

export default function ResetPassword() {
  const { toast } = useFeedback();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      toast.warning('As senhas não coincidem.');
      return;
    }

    if (password.length < 6) {
      toast.warning('A senha deve ter pelo menos 6 caracteres.');
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password: password
      });

      if (error) {
        toast.error('Erro ao redefinir senha: ' + error.message);
      } else {
        toast.success('Senha atualizada com sucesso!');
        router.push('/dashboard/login');
      }
    } catch (err: any) {
      toast.error('Erro inesperado: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 bg-neutral-50">
      <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-lg border border-neutral-100">
        <div className="text-center mb-8 flex flex-col items-center">
          <img src="/logo.png" alt="Logo Limãozinho Kids" className="w-16 h-16 object-contain rounded-2xl mb-3.5 shadow-sm border border-neutral-100" />
          <h2 className="text-xl font-bold text-neutral-800">Redefinir Senha</h2>
          <p className="text-neutral-500 text-sm mt-2">Digite sua nova senha abaixo.</p>
        </div>

        <form onSubmit={handleUpdatePassword} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">Nova Senha</label>
            <input
              type="password"
              required
              className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-neutral-900 text-neutral-900"
              placeholder="******"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">Confirmar Nova Senha</label>
            <input
              type="password"
              required
              className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-neutral-900 text-neutral-900"
              placeholder="******"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-neutral-900 text-white py-2 rounded-md hover:bg-neutral-800 transition-colors flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="animate-spin w-4 h-4" />}
            Salvar Nova Senha
          </button>
        </form>
      </div>
    </main>
  );
}
