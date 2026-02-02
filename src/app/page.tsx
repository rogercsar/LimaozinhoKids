'use client';
import { useAuth } from '@/components/providers/AuthProvider';
import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const { signInWithMock } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Simulating login delay
    setTimeout(() => {
      if (email === 'admin@rendacafe.com' && password === 'admin') {
        signInWithMock();
      } else {
        alert('Caso de uso Demo: Use admin@rendacafe.com / admin');
        setLoading(false);
      }
    }, 1000);
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 bg-neutral-50">
      <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-lg border border-neutral-100">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">Renda Café</h1>
          <p className="text-neutral-500 text-sm">Plataforma de Gestão Integrada</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">E-mail</label>
            <input
              type="email"
              required
              className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-neutral-900 text-neutral-900"
              placeholder="admin@rendacafe.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">Senha</label>
            <input
              type="password"
              required
              className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-neutral-900 text-neutral-900"
              placeholder="admin"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-neutral-900 text-white py-2 rounded-md hover:bg-neutral-800 transition-colors flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="animate-spin w-4 h-4" />}
            Entrar
          </button>
        </form>

        <div className="mt-6 p-3 bg-blue-50 text-blue-800 text-xs rounded-md">
          <strong>Modo Demo:</strong> Use <u>admin@rendacafe.com</u> e senha <u>admin</u> para acessar.
        </div>
      </div>
    </main>
  );
}
