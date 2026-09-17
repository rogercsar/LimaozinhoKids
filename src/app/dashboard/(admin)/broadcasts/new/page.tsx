'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { Upload, Loader2, ArrowLeft, Image as ImageIcon, X, CheckSquare, Square, Search, Zap } from 'lucide-react';
import Link from 'next/link';
import { useFeedback } from '@/components/ui/FeedbackModal';

export default function NewBroadcastPage() {
    const { toast } = useFeedback();
    const [message, setMessage] = useState('');
    const [link, setLink] = useState('');
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);
    
    const [customers, setCustomers] = useState<any[]>([]);
    const [selectedCustomers, setSelectedCustomers] = useState<string[]>([]);
    const [loadingCustomers, setLoadingCustomers] = useState(true);
    const [contactSearch, setContactSearch] = useState('');
    
    const router = useRouter();

    useEffect(() => {
        fetchCustomers();
    }, []);

    const fetchCustomers = async () => {
        setLoadingCustomers(true);
        try {
            const { data, error } = await supabase
                .from('customers')
                .select('id, name, phone, whatsapp')
                .order('name');
            
            if (error) throw error;
            
            // Filtra clientes que têm telefone
            const validCustomers = (data || []).filter((c: any) => {
                const phone = c.whatsapp || (c.phone && !c.phone.includes('Calcinha:') ? c.phone : null);
                return !!phone;
            });
            
            setCustomers(validCustomers);
        } catch (error) {
            console.error('Error fetching customers:', error);
        } finally {
            setLoadingCustomers(false);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;
        const selected = e.target.files[0];
        setFile(selected);
        
        const reader = new FileReader();
        reader.onloadend = () => {
            setPreview(reader.result as string);
        };
        reader.readAsDataURL(selected);
    };

    const removeImage = () => {
        setFile(null);
        setPreview(null);
    };

    const toggleCustomer = (id: string) => {
        setSelectedCustomers(prev => 
            prev.includes(id) ? prev.filter(cId => cId !== id) : [...prev, id]
        );
    };

    const toggleAll = () => {
        const visibleIds = filteredCustomers.map(c => c.id);
        const allVisibleSelected = visibleIds.every(id => selectedCustomers.includes(id));

        if (allVisibleSelected) {
            setSelectedCustomers(prev => prev.filter(id => !visibleIds.includes(id)));
        } else {
            setSelectedCustomers(prev => Array.from(new Set([...prev, ...visibleIds])));
        }
    };

    const filteredCustomers = customers.filter(c => {
        if (!contactSearch.trim()) return true;
        const term = contactSearch.toLowerCase().trim();
        return (
            c.name?.toLowerCase().includes(term) ||
            c.phone?.includes(term) ||
            c.whatsapp?.includes(term)
        );
    });

    const handleCreateBroadcast = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!message.trim() && !file) {
            toast.warning('Preencha a mensagem ou adicione uma imagem.');
            return;
        }

        if (selectedCustomers.length === 0) {
            toast.warning('Selecione pelo menos um cliente.');
            return;
        }

        setUploading(true);

        try {
            let imageUrl = null;
            
            // Upload da imagem com fallback para Base64 se o bucket não existir no Supabase
            if (file) {
                try {
                    const fileExt = file.name.split('.').pop() || 'jpg';
                    const fileName = `${crypto.randomUUID()}.${fileExt}`;
                    
                    // 1. Tentar bucket 'broadcasts'
                    const { error: err1 } = await supabase.storage
                        .from('broadcasts')
                        .upload(fileName, file, { upsert: true });

                    if (!err1) {
                        const { data: { publicUrl } } = supabase.storage
                            .from('broadcasts')
                            .getPublicUrl(fileName);
                        if (publicUrl) imageUrl = publicUrl;
                    } else {
                        // 2. Tentar bucket 'public'
                        const { error: err2 } = await supabase.storage
                            .from('public')
                            .upload(`broadcasts/${fileName}`, file, { upsert: true });

                        if (!err2) {
                            const { data: { publicUrl } } = supabase.storage
                                .from('public')
                                .getPublicUrl(`broadcasts/${fileName}`);
                            if (publicUrl) imageUrl = publicUrl;
                        }
                    }
                } catch (e) {
                    console.warn('Erro ao enviar imagem pro Supabase Storage:', e);
                }

                // 3. Fallback seguro: se não conseguiu a URL pública por falta de bucket, converte para Base64
                if (!imageUrl) {
                    imageUrl = await new Promise<string>((resolve, reject) => {
                        const reader = new FileReader();
                        reader.onloadend = () => resolve(reader.result as string);
                        reader.onerror = reject;
                        reader.readAsDataURL(file);
                    });
                }
            }

            // Criar a transmissão
            const { data: broadcastData, error: broadcastError } = await supabase
                .from('broadcasts')
                .insert({
                    message: message.trim(),
                    link: link.trim() || null,
                    image_url: imageUrl
                })
                .select()
                .single();

            if (broadcastError) throw broadcastError;

            // Vincular destinatários
            const recipientsToInsert = selectedCustomers.map(customerId => ({
                broadcast_id: broadcastData.id,
                customer_id: customerId,
                status: 'pending'
            }));

            const { error: recipientsError } = await supabase
                .from('broadcast_recipients')
                .insert(recipientsToInsert);

            if (recipientsError) throw recipientsError;

            toast.success('Lista de transmissão criada com sucesso! Abrindo tela de disparo via API...');
            router.push(`/dashboard/broadcasts/${broadcastData.id}?autoSend=true`);

        } catch (error: any) {
            console.error('Erro ao criar transmissão:', error);
            toast.error('Erro ao criar transmissão: ' + (error.message || 'Erro inesperado'));
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="space-y-6 max-w-5xl mx-auto pb-12">
            <div className="flex items-center gap-4">
                <Link href="/dashboard/broadcasts" className="text-neutral-500 hover:text-neutral-900 transition-colors p-2 bg-neutral-100 rounded-full hover:bg-neutral-200">
                    <ArrowLeft size={20} />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-neutral-900">Nova Transmissão</h1>
                    <p className="text-neutral-500">Configure a mensagem e selecione os clientes para o disparo via API ou WhatsApp Web.</p>
                </div>
            </div>

            <form onSubmit={handleCreateBroadcast} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Lado Esquerdo: Conteúdo */}
                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-xl border border-neutral-200 shadow-sm space-y-5">
                        <h2 className="text-lg font-bold text-neutral-900 border-b border-neutral-100 pb-2">Conteúdo da Mensagem</h2>
                        
                        <div>
                            <label className="block text-sm font-medium text-neutral-700 mb-1">Texto da Mensagem</label>
                            <textarea
                                className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-neutral-900 min-h-[120px] text-neutral-900"
                                placeholder="Olá! Confira nossa nova coleção..."
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-neutral-700 mb-1">Link de Acesso (Opcional)</label>
                            <input
                                type="url"
                                className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-neutral-900 text-neutral-900"
                                placeholder="https://seudominio.com.br"
                                value={link}
                                onChange={(e) => setLink(e.target.value)}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-neutral-700 mb-1">Imagem Anexa (Opcional)</label>
                            
                            {preview ? (
                                <div className="relative inline-block mt-2 border border-neutral-200 rounded-lg p-2 bg-neutral-50">
                                    <img src={preview} alt="Preview" className="max-h-48 rounded-md object-contain" />
                                    <button 
                                        type="button" 
                                        onClick={removeImage}
                                        className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600 shadow-sm"
                                    >
                                        <X size={14} />
                                    </button>
                                </div>
                            ) : (
                                <div className="mt-2 flex justify-center rounded-lg border border-dashed border-neutral-300 px-6 py-8 hover:bg-neutral-50 transition-colors">
                                    <div className="text-center">
                                        <ImageIcon className="mx-auto h-12 w-12 text-neutral-300" aria-hidden="true" />
                                        <div className="mt-4 flex text-sm leading-6 text-neutral-600 justify-center">
                                            <label
                                                htmlFor="file-upload"
                                                className="relative cursor-pointer rounded-md bg-white font-semibold text-neutral-900 focus-within:outline-none hover:text-neutral-700"
                                            >
                                                <span>Faça upload de uma imagem</span>
                                                <input id="file-upload" name="file-upload" type="file" className="sr-only" accept="image/*" onChange={handleFileChange} />
                                            </label>
                                        </div>
                                        <p className="text-xs leading-5 text-neutral-500">PNG, JPG, GIF até 5MB</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Lado Direito: Destinatários com Pesquisa de Contato */}
                <div className="bg-white rounded-xl border border-neutral-200 shadow-sm flex flex-col h-[600px]">
                    <div className="p-6 border-b border-neutral-100 space-y-3">
                        <div className="flex justify-between items-center">
                            <div>
                                <h2 className="text-lg font-bold text-neutral-900">Destinatários</h2>
                                <p className="text-xs text-neutral-500">{selectedCustomers.length} de {customers.length} clientes selecionados</p>
                            </div>
                            <button
                                type="button"
                                onClick={toggleAll}
                                className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 bg-blue-50 px-2.5 py-1.5 rounded-lg"
                            >
                                {selectedCustomers.length === customers.length ? <CheckSquare size={16} /> : <Square size={16} />}
                                {selectedCustomers.length === customers.length ? 'Desmarcar Todos' : 'Selecionar Visíveis'}
                            </button>
                        </div>

                        {/* Campo de Pesquisa de Contatos */}
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={16} />
                            <input 
                                type="text"
                                placeholder="Pesquisar contato por nome ou telefone..."
                                value={contactSearch}
                                onChange={(e) => setContactSearch(e.target.value)}
                                className="w-full pl-9 pr-8 py-2 bg-neutral-50 border border-neutral-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#25D366]"
                            />
                            {contactSearch && (
                                <button 
                                    type="button"
                                    onClick={() => setContactSearch('')}
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                                >
                                    <X size={14} />
                                </button>
                            )}
                        </div>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto p-2">
                        {loadingCustomers ? (
                            <div className="flex justify-center items-center h-full text-neutral-400 text-sm gap-2">
                                <Loader2 className="animate-spin" size={16} /> Carregando clientes...
                            </div>
                        ) : filteredCustomers.length === 0 ? (
                            <div className="flex justify-center items-center h-full text-neutral-400 text-sm p-4 text-center">
                                {contactSearch ? `Nenhum contato encontrado para "${contactSearch}".` : 'Nenhum cliente com telefone cadastrado.'}
                            </div>
                        ) : (
                            <ul className="divide-y divide-neutral-100">
                                {filteredCustomers.map(c => {
                                    const isSelected = selectedCustomers.includes(c.id);
                                    return (
                                        <li 
                                            key={c.id} 
                                            onClick={() => toggleCustomer(c.id)}
                                            className={`p-3 flex items-center gap-3 cursor-pointer hover:bg-neutral-50 transition-colors rounded-lg mx-2 my-1 ${isSelected ? 'bg-blue-50/50' : ''}`}
                                        >
                                            <div className="flex-shrink-0 text-blue-600">
                                                {isSelected ? <CheckSquare size={20} /> : <Square size={20} className="text-neutral-400" />}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-bold text-neutral-900 truncate">{c.name}</p>
                                                <p className="text-xs text-neutral-500">{c.whatsapp || c.phone}</p>
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </div>
                    
                    <div className="p-4 border-t border-neutral-100 bg-neutral-50 rounded-b-xl">
                        <button
                            type="submit"
                            disabled={uploading || loadingCustomers || customers.length === 0}
                            className="w-full flex justify-center items-center gap-2 bg-[#25D366] hover:bg-[#1ebd5b] text-white py-3 px-4 rounded-xl font-bold text-xs disabled:opacity-50 transition-colors shadow-md"
                        >
                            {uploading ? (
                                <>
                                    <Loader2 className="animate-spin" size={18} /> Processando...
                                </>
                            ) : (
                                <>
                                    <Zap size={18} />
                                    Criar e Disparar via API ({selectedCustomers.length})
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
}
