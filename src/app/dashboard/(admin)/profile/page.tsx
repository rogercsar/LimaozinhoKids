'use client';
import { useEffect, useState, useRef } from 'react';

import { useAuth } from '@/components/providers/AuthProvider';
import { supabase } from '@/lib/supabase';
import { User, Mail, Phone, Shield, Camera, Lock, Loader2 } from 'lucide-react';
import { useFeedback } from '@/components/ui/FeedbackModal';

export default function ProfilePage() {
    const { user, refreshProfile, updateProfileLocally } = useAuth();
    const { toast } = useFeedback();
    const [isLoading, setIsLoading] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    
    const [profile, setProfile] = useState({
        name: '',
        email: '',
        phone: '',
        document: '',
        avatar_url: '',
        admission_date: ''
    });


    const [initialProfile, setInitialProfile] = useState<any>(null);

    const [passwordData, setPasswordData] = useState({
        current: '',
        new: '',
        confirm: ''
    });

    useEffect(() => {

        if (user) {
            fetchProfile();
        }
    }, [user]);

    const fetchProfile = async () => {
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', user?.id)
                .single();

            if (error) throw error;
            if (data) {
                const fetchedProfile = {
                    name: data.full_name || '',
                    email: data.email || user?.email || '',
                    phone: data.phone || '',
                    document: data.cpf || '',
                    avatar_url: data.avatar_url || '',
                    admission_date: data.admission_date || ''
                };

                setProfile(fetchedProfile);
                setInitialProfile(fetchedProfile);
            }
        } catch (error) {
            console.error('Error fetching profile:', error);
        }
    };

    const hasChanges = initialProfile && JSON.stringify(profile) !== JSON.stringify(initialProfile);

    const handleCancel = () => {
        setProfile(initialProfile);
        setIsEditing(false);
    };

    const handleSaveProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const { error } = await supabase
                .from('profiles')
                .update({
                    full_name: profile.name,
                    phone: profile.phone,
                    cpf: profile.document,
                    avatar_url: profile.avatar_url,
                    admission_date: profile.admission_date
                })


                .eq('id', user?.id);


            if (error) throw error;
            setInitialProfile({ ...profile });
            setIsEditing(false);
            updateProfileLocally({
                full_name: profile.name,
                phone: profile.phone,
                cpf: profile.document,
                avatar_url: profile.avatar_url,
                admission_date: profile.admission_date
            });
            await refreshProfile();
            toast.success('Perfil atualizado com sucesso!');

        } catch (error: any) {
            toast.error('Erro ao atualizar perfil: ' + error.message);
        } finally {
            setIsLoading(false);
        }
    };


    const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !user) return;

        setIsLoading(true);
        try {
            const fileExt = file.name.split('.').pop();
            const fileName = `${user.id}-${Math.random()}.${fileExt}`;
            const filePath = fileName; // Direto na raiz do bucket

            const { error: uploadError } = await supabase.storage
                .from('avatars')
                .upload(filePath, file, {
                    upsert: true,
                    cacheControl: '3600'
                });


            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage
                .from('avatars')
                .getPublicUrl(filePath);


            setProfile(prev => ({ ...prev, avatar_url: publicUrl }));
            updateProfileLocally({ avatar_url: publicUrl });
            
            // Auto-save to profile
            await supabase
                .from('profiles')
                .update({ avatar_url: publicUrl })
                .eq('id', user.id);

            await refreshProfile();
            toast.success('Foto de perfil atualizada com sucesso!');

        } catch (error: any) {
            toast.error('Erro no upload: ' + error.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleUpdatePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        // Password logic remains similar but using supabase.auth.updateUser
        toast.info('Funcionalidade de troca de senha via Supabase Auth.');
    };


    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-neutral-900">Meu Perfil</h1>
                    <p className="text-neutral-500">Gerencie suas informações pessoais e credenciais.</p>
                </div>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
                {/* Left Column: Avatar & Summary */}
                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-xl border border-neutral-200 shadow-sm text-center">
                        <div 
                            className="relative inline-block mb-4 group cursor-pointer"
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <div className="h-24 w-24 bg-neutral-900 rounded-full flex items-center justify-center text-white font-bold text-3xl mx-auto ring-4 ring-neutral-50 overflow-hidden">
                                {profile.avatar_url ? (
                                    <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                                ) : (
                                    profile.name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'A'
                                )}
                            </div>
                            <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                {isLoading ? <Loader2 className="text-white animate-spin" size={24} /> : <Camera className="text-white" size={24} />}
                            </div>
                            <input 
                                type="file" 
                                ref={fileInputRef} 
                                className="hidden" 
                                accept="image/*"
                                onChange={handlePhotoUpload}
                            />
                        </div>

                        <h2 className="text-xl font-bold text-neutral-900">{profile.name}</h2>
                        <p className="text-sm text-neutral-500">{profile.email}</p>
                        
                        <div className="mt-6 flex items-center justify-center gap-2 text-sm font-medium text-green-700 bg-green-50 py-2 rounded-lg border border-green-100">
                            <Shield size={16} /> Conta Verificada
                        </div>
                    </div>
                </div>

                {/* Right Column: Forms */}
                <div className="md:col-span-2 space-y-6">
                    {/* Personal Info Form */}
                    <div className="bg-white rounded-xl border border-neutral-200 shadow-sm overflow-hidden">
                        <div className="p-4 bg-neutral-50 border-b border-neutral-200 font-bold text-neutral-900 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <User size={18} /> Informações Pessoais
                            </div>
                            {!isEditing && (
                                <button 
                                    onClick={() => setIsEditing(true)}
                                    className="text-xs bg-neutral-900 text-white px-3 py-1.5 rounded-lg hover:bg-neutral-800 transition-all"
                                >
                                    Editar Perfil
                                </button>
                            )}
                        </div>
                        <form onSubmit={handleSaveProfile} className="p-6 space-y-4">
                            <div className="grid md:grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-sm font-medium text-neutral-700">Nome Completo</label>
                                    <input 
                                        type="text" 
                                        disabled={!isEditing}
                                        value={profile.name}
                                        onChange={(e) => setProfile({...profile, name: e.target.value})}
                                        className="w-full px-4 py-2 border border-neutral-300 rounded-md focus:ring-2 focus:ring-neutral-900 focus:outline-none disabled:bg-neutral-50 disabled:text-neutral-500" 
                                        required
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-sm font-medium text-neutral-700">CPF</label>
                                    <input 
                                        type="text" 
                                        disabled={!isEditing}
                                        value={profile.document}
                                        onChange={(e) => setProfile({...profile, document: e.target.value})}
                                        className="w-full px-4 py-2 border border-neutral-300 rounded-md focus:ring-2 focus:ring-neutral-900 focus:outline-none disabled:bg-neutral-50 disabled:text-neutral-500" 
                                    />
                                </div>

                                <div className="space-y-1">
                                    <label className="text-sm font-medium text-neutral-700">E-mail</label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-2.5 text-neutral-400" size={16} />
                                        <input 
                                            type="email" 
                                            disabled={!isEditing}
                                            value={profile.email}
                                            onChange={(e) => setProfile({...profile, email: e.target.value})}
                                            className="w-full pl-10 pr-4 py-2 border border-neutral-300 rounded-md focus:ring-2 focus:ring-neutral-900 focus:outline-none disabled:bg-neutral-50 disabled:text-neutral-500" 
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-sm font-medium text-neutral-700">Telefone</label>
                                    <div className="relative">
                                        <Phone className="absolute left-3 top-2.5 text-neutral-400" size={16} />
                                        <input 
                                            type="tel" 
                                            disabled={!isEditing}
                                            value={profile.phone}
                                            onChange={(e) => setProfile({...profile, phone: e.target.value})}
                                            className="w-full pl-10 pr-4 py-2 border border-neutral-300 rounded-md focus:ring-2 focus:ring-neutral-900 focus:outline-none disabled:bg-neutral-50 disabled:text-neutral-500" 
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-sm font-medium text-neutral-700">Data de Admissão</label>
                                    <input 
                                        type="date" 
                                        disabled={!isEditing}
                                        value={profile.admission_date}
                                        onChange={(e) => setProfile({...profile, admission_date: e.target.value})}
                                        className="w-full px-4 py-2 border border-neutral-300 rounded-md focus:ring-2 focus:ring-neutral-900 focus:outline-none disabled:bg-neutral-50 disabled:text-neutral-500" 
                                    />
                                </div>
                            </div>

                            
                            {isEditing && (
                                <div className="pt-4 flex justify-end gap-3 border-t border-neutral-100">
                                    <button 
                                        type="button"
                                        onClick={handleCancel}
                                        className="px-6 py-2 text-neutral-600 hover:bg-neutral-50 font-medium rounded-lg transition-colors"
                                    >
                                        Cancelar
                                    </button>
                                    {hasChanges && (
                                        <button 
                                            type="submit" 
                                            disabled={isLoading}
                                            className="px-6 py-2 bg-neutral-900 text-white font-medium rounded-lg hover:bg-neutral-800 disabled:opacity-70 transition-all animate-in fade-in slide-in-from-right-2"
                                        >
                                            {isLoading ? 'Salvando...' : 'Salvar Alterações'}
                                        </button>
                                    )}
                                </div>
                            )}
                        </form>
                    </div>


                    {/* Password Form */}
                    <div className="bg-white rounded-xl border border-neutral-200 shadow-sm overflow-hidden">
                        <div className="p-4 bg-neutral-50 border-b border-neutral-200 font-bold text-neutral-900 flex items-center gap-2">
                            <Lock size={18} /> Alterar Senha
                        </div>
                        <form onSubmit={handleUpdatePassword} className="p-6 space-y-4">
                            <div className="space-y-4">
                                <div className="space-y-1 max-w-md">
                                    <label className="text-sm font-medium text-neutral-700">Senha Atual</label>
                                    <input 
                                        type="password" 
                                        value={passwordData.current}
                                        onChange={(e) => setPasswordData({...passwordData, current: e.target.value})}
                                        className="w-full px-4 py-2 border border-neutral-300 rounded-md focus:ring-2 focus:ring-neutral-900 focus:outline-none" 
                                        required
                                    />
                                </div>
                                <div className="grid md:grid-cols-2 gap-4 max-w-full">
                                    <div className="space-y-1">
                                        <label className="text-sm font-medium text-neutral-700">Nova Senha</label>
                                        <input 
                                            type="password" 
                                            value={passwordData.new}
                                            onChange={(e) => setPasswordData({...passwordData, new: e.target.value})}
                                            className="w-full px-4 py-2 border border-neutral-300 rounded-md focus:ring-2 focus:ring-neutral-900 focus:outline-none" 
                                            required
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-sm font-medium text-neutral-700">Confirmar Nova Senha</label>
                                        <input 
                                            type="password" 
                                            value={passwordData.confirm}
                                            onChange={(e) => setPasswordData({...passwordData, confirm: e.target.value})}
                                            className="w-full px-4 py-2 border border-neutral-300 rounded-md focus:ring-2 focus:ring-neutral-900 focus:outline-none" 
                                            required
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="pt-4 flex justify-end">
                                <button 
                                    type="submit" 
                                    disabled={isLoading || !passwordData.current || !passwordData.new}
                                    className="px-6 py-2 bg-neutral-100 text-neutral-900 border border-neutral-200 font-medium rounded-lg hover:bg-neutral-200 disabled:opacity-50 transition-colors"
                                >
                                    Atualizar Senha
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
