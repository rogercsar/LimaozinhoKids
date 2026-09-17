'use client';
import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { Loader2, Save, Tag, Building2, MapPin, AlertCircle } from 'lucide-react';
import { useFeedback } from '@/components/ui/FeedbackModal';
import { 
    validateCNPJ, validateCPF, fetchCNPJData, fetchCEPData, 
    formatCNPJ, formatCPF, formatCEP 
} from '@/utils/documentValidation';

export function SupplierForm({ initialData, onSuccess }: { initialData?: any, onSuccess?: (supplier?: any) => void }) {
    const { showSuccess, showError, showWarning, prompt } = useFeedback();
    const hasInitialized = useRef(false);
    const [isDirty, setIsDirty] = useState(false);
    const [loading, setLoading] = useState(false);
    const [searchingCNPJ, setSearchingCNPJ] = useState(false);
    const [searchingCEP, setSearchingCEP] = useState(false);
    const [documentError, setDocumentError] = useState<string | null>(null);
    const [cepError, setCepError] = useState<string | null>(null);
    const [categories, setCategories] = useState<string[]>([]);
    
    const [formData, setFormData] = useState(initialData || {
        name: '',
        cnpj: '',
        cep: '',
        email: '',
        contact_name: '',
        phone: '',
        address: '',
        products: ''
    });

    useEffect(() => {
        if (initialData && !hasInitialized.current) {
            setFormData(initialData);
            hasInitialized.current = true;
        }
        fetchCategories();
    }, [initialData]);

    useEffect(() => {
        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            if (isDirty) {
                e.preventDefault();
                e.returnValue = '';
            }
        };
        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [isDirty]);

    const fetchCategories = async () => {
        const { data } = await supabase.from('products').select('category');
        if (data) {
            const uniqueCategories = Array.from(new Set(data.map((p: any) => p.category).filter(Boolean)));
            setCategories(uniqueCategories as string[]);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setIsDirty(true);
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleDocumentBlur = () => {
        const doc = (formData.cnpj || '').replace(/\D/g, '');
        if (!doc) {
            setDocumentError(null);
            return;
        }

        if (doc.length === 14) {
            if (!validateCNPJ(doc)) {
                setDocumentError('CNPJ matematicamente inválido. Verifique os dígitos numéricos.');
            } else {
                setDocumentError(null);
                setFormData((prev: any) => ({ ...prev, cnpj: formatCNPJ(doc) }));
            }
        } else if (doc.length === 11) {
            if (!validateCPF(doc)) {
                setDocumentError('CPF matematicamente inválido. Verifique os dígitos numéricos.');
            } else {
                setDocumentError(null);
                setFormData((prev: any) => ({ ...prev, cnpj: formatCPF(doc) }));
            }
        } else {
            setDocumentError('Documento deve conter 14 dígitos (CNPJ) ou 11 dígitos (CPF).');
        }
    };

    const handleLookupCNPJ = async () => {
        const cleanDoc = (formData.cnpj || '').replace(/\D/g, '');
        if (cleanDoc.length !== 14) {
            return showWarning('Preencha um CNPJ válido com 14 dígitos para consultar.', 'CNPJ Incompleto');
        }

        if (!validateCNPJ(cleanDoc)) {
            setDocumentError('CNPJ matematicamente inválido. Busca bloqueada.');
            return showError('CNPJ matematicamente inválido (dígitos verificadores incorretos). Busca bloqueada.', 'Validação Bloqueada');
        }

        setSearchingCNPJ(true);
        setDocumentError(null);

        try {
            const data = await fetchCNPJData(cleanDoc);
            setFormData((prev: any) => ({
                ...prev,
                name: data.razaoSocial || prev.name,
                address: `${data.logradouro}${data.numero ? `, ${data.numero}` : ''}${data.bairro ? ` - ${data.bairro}` : ''}${data.municipio ? `, ${data.municipio}` : ''}${data.uf ? ` - ${data.uf}` : ''}`,
                cep: data.cep || prev.cep
            }));
            showSuccess(`Razão Social: ${data.razaoSocial}\nSituação: ${data.situacaoCadastral}`, 'CNPJ Localizado!');
        } catch (err: any) {
            showError(err.message || 'Erro ao consultar CNPJ nas bases públicas.', 'Consulta CNPJ');
        } finally {
            setSearchingCNPJ(false);
        }
    };

    const handleLookupCEP = async () => {
        const cleanCEP = (formData.cep || '').replace(/\D/g, '');
        if (cleanCEP.length !== 8) {
            setCepError('CEP deve conter exatamente 8 dígitos.');
            return showWarning('CEP deve conter exatamente 8 dígitos numéricos.', 'CEP Inválido');
        }

        setSearchingCEP(true);
        setCepError(null);

        try {
            const data = await fetchCEPData(cleanCEP);
            const formattedAddress = `${data.logradouro}${data.bairro ? `, ${data.bairro}` : ''}${data.localidade ? `, ${data.localidade}` : ''}${data.uf ? ` - ${data.uf}` : ''}`;
            setFormData((prev: any) => ({
                ...prev,
                address: formattedAddress,
                cep: data.cep
            }));
        } catch (err: any) {
            setCepError(err.message);
            showError(err.message || 'Erro ao consultar CEP no ViaCEP.', 'Consulta CEP');
        } finally {
            setSearchingCEP(false);
        }
    };

    const toggleCategoryTag = (category: string) => {
        const currentProducts = formData.products ? formData.products.split(',').map((s: string) => s.trim()).filter(Boolean) : [];
        if (currentProducts.includes(category)) {
            const newProducts = currentProducts.filter((c: string) => c !== category).join(', ');
            setFormData({ ...formData, products: newProducts });
        } else {
            currentProducts.push(category);
            setFormData({ ...formData, products: currentProducts.join(', ') });
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const doc = (formData.cnpj || '').replace(/\D/g, '');
        if (doc) {
            if (doc.length === 14 && !validateCNPJ(doc)) {
                setDocumentError('CNPJ matematicamente inválido.');
                return showError('CNPJ matematicamente inválido. Corrija o campo antes de salvar.', 'Validação de Documento');
            }
            if (doc.length === 11 && !validateCPF(doc)) {
                setDocumentError('CPF matematicamente inválido.');
                return showError('CPF matematicamente inválido. Corrija o campo antes de salvar.', 'Validação de Documento');
            }
        }

        setLoading(true);
        setIsDirty(false);

        try {
            let error;
            let data;

            if (formData.id) {
                const { error: updateError, data: updateData } = await supabase
                    .from('suppliers')
                    .update(formData)
                    .eq('id', formData.id)
                    .select()
                    .single();
                error = updateError;
                data = updateData;
            } else {
                const { error: insertError, data: insertData } = await supabase
                    .from('suppliers')
                    .insert([formData])
                    .select()
                    .single();
                error = insertError;
                data = insertData;
            }

            if (error) throw error;

            showSuccess('Fornecedor salvo com sucesso!');
            if (onSuccess && data) onSuccess(data); 

        } catch (error: any) {
            console.error('Erro ao salvar fornecedor:', error);
            showError('Erro ao salvar fornecedor: ' + (error.message || 'Verifique os dados e tente novamente.'));
        } finally {
            setLoading(false);
        }
    };

    const inputClassName = "mt-1 block w-full rounded-xl border border-neutral-200 bg-neutral-50 p-2.5 text-xs text-neutral-900 outline-none focus:ring-2 focus:ring-[#25D366]";
    const currentSelectedTags = formData.products ? formData.products.split(',').map((s: string) => s.trim()).filter(Boolean) : [];

    const handleAddNew = async () => {
        const newValue = await prompt({
            title: 'Nova Categoria',
            message: 'Digite o nome da nova categoria para este fornecedor:',
            placeholder: 'Ex: Calçados, Moda Praia, Acessórios...'
        });
        if (newValue && newValue.trim() !== '') {
            const trimmed = newValue.trim();
            setCategories(prev => Array.from(new Set([...prev, trimmed])));
            
            const currentProducts = formData.products ? formData.products.split(',').map((s: string) => s.trim()).filter(Boolean) : [];
            if (!currentProducts.includes(trimmed)) {
                currentProducts.push(trimmed);
                setFormData({ ...formData, products: currentProducts.join(', ') });
            }
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-neutral-700">Razão Social / Nome da Empresa</label>
                    <input required name="name" value={formData.name} onChange={handleChange} className={inputClassName} placeholder="Ex: Fornecedor de Roupas LTDA" />
                </div>

                <div>
                    <label className="block text-xs font-semibold text-neutral-700">CNPJ / CPF</label>
                    <div className="relative flex items-center gap-1 mt-1">
                        <input 
                            required 
                            name="cnpj" 
                            value={formData.cnpj} 
                            onChange={handleChange} 
                            onBlur={handleDocumentBlur}
                            className={`w-full rounded-xl border p-2.5 text-xs text-neutral-900 outline-none focus:ring-2 focus:ring-[#25D366] ${
                                documentError ? 'border-red-400 bg-red-50/30' : 'border-neutral-200 bg-neutral-50'
                            }`} 
                            placeholder="00.000.000/0001-00" 
                        />
                        {(formData.cnpj || '').replace(/\D/g, '').length === 14 && (
                            <button
                                type="button"
                                onClick={handleLookupCNPJ}
                                disabled={searchingCNPJ}
                                className="px-3 py-2.5 bg-neutral-900 hover:bg-black text-white text-xs font-bold rounded-xl transition-colors shrink-0 flex items-center gap-1 disabled:opacity-50"
                                title="Consultar CNPJ na Receita Federal"
                            >
                                {searchingCNPJ ? <Loader2 size={14} className="animate-spin" /> : <Building2 size={14} />}
                                <span className="hidden sm:inline">Buscar CNPJ</span>
                            </button>
                        )}
                    </div>
                    {documentError && (
                        <p className="text-[10px] text-red-600 font-bold mt-1 flex items-center gap-1">
                            <AlertCircle size={12} /> {documentError}
                        </p>
                    )}
                </div>

                <div>
                    <label className="block text-xs font-semibold text-neutral-700">CEP</label>
                    <div className="relative flex items-center gap-1 mt-1">
                        <input 
                            name="cep" 
                            value={formData.cep} 
                            onChange={handleChange}
                            onBlur={() => {
                                const clean = (formData.cep || '').replace(/\D/g, '');
                                if (clean.length === 8) handleLookupCEP();
                            }}
                            className={`w-full rounded-xl border p-2.5 text-xs text-neutral-900 outline-none focus:ring-2 focus:ring-[#25D366] ${
                                cepError ? 'border-red-400 bg-red-50/30' : 'border-neutral-200 bg-neutral-50'
                            }`} 
                            placeholder="78000-000" 
                        />
                        <button
                            type="button"
                            onClick={handleLookupCEP}
                            disabled={searchingCEP}
                            className="px-3 py-2.5 bg-neutral-900 hover:bg-black text-white text-xs font-bold rounded-xl transition-colors shrink-0 flex items-center gap-1 disabled:opacity-50"
                            title="Buscar endereço pelo CEP no ViaCEP"
                        >
                            {searchingCEP ? <Loader2 size={14} className="animate-spin" /> : <MapPin size={14} />}
                            <span className="hidden sm:inline">Buscar CEP</span>
                        </button>
                    </div>
                    {cepError && (
                        <p className="text-[10px] text-red-600 font-bold mt-1 flex items-center gap-1">
                            <AlertCircle size={12} /> {cepError}
                        </p>
                    )}
                </div>

                <div>
                    <label className="block text-xs font-semibold text-neutral-700">E-mail</label>
                    <input type="email" name="email" value={formData.email} onChange={handleChange} className={inputClassName} placeholder="fornecedor@exemplo.com" />
                </div>

                <div>
                    <label className="block text-xs font-semibold text-neutral-700">Nome do Contato</label>
                    <input name="contact_name" value={formData.contact_name} onChange={handleChange} className={inputClassName} placeholder="Nome do representante" />
                </div>

                <div>
                    <label className="block text-xs font-semibold text-neutral-700">Telefone / WhatsApp</label>
                    <input name="phone" value={formData.phone} onChange={handleChange} className={inputClassName} placeholder="(65) 99999-9999" />
                </div>

                <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-neutral-700">Endereço Completo</label>
                    <input name="address" value={formData.address} onChange={handleChange} className={inputClassName} placeholder="Rua, Número, Bairro, Cidade - UF" />
                </div>
                
                <div className="md:col-span-2">
                    <div className="flex justify-between items-center mb-2">
                        <label className="block text-xs font-semibold text-neutral-700">Categorias de Produtos Fornecidos</label>
                        <button type="button" onClick={handleAddNew} className="text-xs text-blue-600 hover:text-blue-800 font-bold">+ Nova Categoria</button>
                    </div>
                    
                    {categories.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                            {categories.map(category => {
                                const isSelected = currentSelectedTags.includes(category);
                                return (
                                    <button
                                        key={category}
                                        type="button"
                                        onClick={() => toggleCategoryTag(category)}
                                        className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors border ${
                                            isSelected 
                                            ? 'bg-neutral-900 text-white border-neutral-900' 
                                            : 'bg-neutral-100 text-neutral-600 border-neutral-200 hover:border-neutral-900 hover:text-neutral-900'
                                        }`}
                                    >
                                        #{category}
                                    </button>
                                );
                            })}
                        </div>
                    ) : (
                        <p className="text-xs text-neutral-500 italic">Nenhuma categoria cadastrada ainda. Clique em "+ Nova Categoria" para adicionar.</p>
                    )}
                </div>
            </div>

            <div className="flex justify-end pt-4">
                <button type="submit" disabled={loading} className="flex items-center gap-2 bg-neutral-900 text-white px-5 py-2.5 rounded-xl text-xs font-bold hover:bg-black transition-all shadow-md disabled:opacity-50">
                    {loading ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
                    Salvar Fornecedor
                </button>
            </div>
        </form>
    );
}
