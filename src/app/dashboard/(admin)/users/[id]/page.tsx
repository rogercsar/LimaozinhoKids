'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { EmployeeForm } from '@/components/users/EmployeeForm';
import { ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { useFeedback } from '@/components/ui/FeedbackModal';

export default function EditUserPage() {
    const router = useRouter();
    const params = useParams();
    const { toast } = useFeedback();
    const id = params?.id as string;
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (id) fetchUser();
    }, [id]);

    async function fetchUser() {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', id)
                .single();
            if (error) throw error;
            setUser(data);
        } catch (error: any) {
            console.error('Error fetching user:', error);
            toast.error('Erro ao carregar dados do funcionário.');
            router.push('/dashboard/users');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="max-w-2xl mx-auto">
            <div className="mb-6 flex items-center gap-4">
                <Link
                    href="/dashboard/users"
                    className="p-2 hover:bg-neutral-100 rounded-full transition-colors"
                >
                    <ArrowLeft size={20} className="text-neutral-600" />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-neutral-900">Editar Funcionário</h1>
                    <p className="text-neutral-500">Atualize as informações de {user?.full_name || '...'}.</p>
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-neutral-200 shadow-sm">
                {loading ? (
                    <div className="flex justify-center py-10">
                        <Loader2 className="animate-spin text-neutral-400" />
                    </div>
                ) : (
                    <EmployeeForm 
                        initialData={user} 
                        isEditing={true}
                        onSuccess={() => router.push('/dashboard/users')} 
                    />
                )}
            </div>
        </div>
    );
}
