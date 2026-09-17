'use client';
import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Loader2, Lock, Save, AlertTriangle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useFeedback } from '@/components/ui/FeedbackModal';

export default function ForcePasswordChangePage() {
    const { toast } = useFeedback();
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            toast.warning('As senhas não coincidem!');
            return;
        }

        setLoading(true);
        try {
            // 1. Update Auth Password
            const { error: authError } = await supabase.auth.updateUser({ password });
            if (authError) throw authError;

            // 2. Update Profile flag
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const { error: profileError } = await supabase
                    .from('profiles')
                    .update({ must_change_password: false })
                    .eq('id', user.id);
                if (profileError) throw profileError;
            }

            toast.success('Senha alterada com sucesso!');
            router.push('/dashboard');
        } catch (error: any) {
            toast.error('Erro ao alterar senha: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-neutral-50 p-6">
            <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-neutral-100 overflow-hidden">
                <div className="p-6 bg-amber-50 border-b border-amber-100 flex items-center gap-3">
                    <div className="p-2 bg-amber-100 rounded-lg text-amber-600">
                        <AlertTriangle size={24} />
                    </div>
                    <div>
                        <h1 className="font-bold text-amber-900">Troca de Senha Obrigatória</h1>
                        <p className="text-xs text-amber-700">Por segurança, altere sua senha no primeiro acesso.</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-6">
                    <div className="space-y-4">
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-neutral-500 uppercase flex items-center gap-1.5">
                                <Lock size={14} /> Nova Senha
                            </label>
                            <input 
                                type="password"
                                required 
                                minLength={6}
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:ring-2 focus:ring-neutral-900 outline-none text-neutral-900" 
                                placeholder="Mínimo 6 caracteres"
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-bold text-neutral-500 uppercase flex items-center gap-1.5">
                                <Lock size={14} /> Confirmar Nova Senha
                            </label>
                            <input 
                                type="password"
                                required 
                                minLength={6}
                                value={confirmPassword}
                                onChange={e => setConfirmPassword(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:ring-2 focus:ring-neutral-900 outline-none text-neutral-900" 
                                placeholder="Repita a nova senha"
                            />
                        </div>
                    </div>

                    <button 
                        type="submit" 
                        disabled={loading}
                        className="w-full bg-neutral-900 text-white py-3.5 rounded-xl font-bold hover:bg-neutral-800 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                        {loading ? <Loader2 className="animate-spin" /> : <Save size={20} />}
                        Salvar Nova Senha
                    </button>
                </form>
            </div>
        </div>
    );
}
