'use client';
import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { Loader2, Save, Users, Maximize2, Building2, MapPin, AlertCircle } from 'lucide-react';
import Select from '@/components/ui/Select';
import { useFeedback } from '@/components/ui/FeedbackModal';
import { 
    validateCPF, validateCNPJ, fetchCNPJData, fetchCEPData, 
    formatCPF, formatCNPJ, formatCEP 
} from '@/utils/documentValidation';

export function CustomerForm({ initialData, onSuccess }: { initialData?: any, onSuccess?: () => void }) {
    const { showSuccess, showError, showWarning } = useFeedback();
    const hasInitialized = useRef(false);
    const [isDirty, setIsDirty] = useState(false);
    const [loading, setLoading] = useState(false);
    const [searchingCNPJ, setSearchingCNPJ] = useState(false);
    const [searchingCEP, setSearchingCEP] = useState(false);
    const [documentError, setDocumentError] = useState<string | null>(null);
    const [cepError, setCepError] = useState<string | null>(null);

    const [availableSizes, setAvailableSizes] = useState<any[]>([]);
    const [formData, setFormData] = useState(initialData || {
        name: '',
        email: '',
        phone: '',
        whatsapp: '',
        cpf_cnpj: '',
        cep: '',
        birth_date: '',
        gender: '',
        is_active: true,
        address: '',
        notes: ''
    });

    const parsePhoneToSizes = (phone: string) => {
        if (!phone) return { calcinha: '', sutia: '' };
        let match = phone.match(/Calcinha:\s*(.*?)cm\s*\|\s*Sutiã:\s*(.*?)cm/);
        if (match) return { calcinha: match[1].trim(), sutia: match[2].trim() };
        match = phone.match(/Calcinha:\s*(.*?)\s*\|\s*Sutiã:\s*(.*)/);
        if (match) return { calcinha: match[1].trim(), sutia: match[2].trim() };
        return { calcinha: '', sutia: '' };
    };

    const [sizes, setSizes] = useState({ calcinha: '', sutia: '' });

    useEffect(() => {
        async function fetchSizes() {
            const { data } = await supabase.from('sizes').select('*').order('name');
            if (data) setAvailableSizes(data);
        }
        fetchSizes();
    }, []);

    useEffect(() => {
        if (initialData && !hasInitialized.current) {
            if (initialData?.measurements) {
                setSizes(parsePhoneToSizes(initialData.measurements));
            } else if (initialData?.phone) {
                setSizes(parsePhoneToSizes(initialData.phone));
            }
            setFormData(initialData);
            hasInitialized.current = true;
        }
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

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setIsDirty(true);
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // Validação matemática de CPF / CNPJ no blur
    const handleDocumentBlur = () => {
        const doc = (formData.cpf_cnpj || '').replace(/\D/g, '');
        if (!doc) {
            setDocumentError(null);
            return;
        }

        if (doc.length === 11) {
            if (!validateCPF(doc)) {
                setDocumentError('CPF matematicamente inválido. Verifique os dígitos numéricos.');
            } else {
                setDocumentError(null);
                setFormData((prev: any) => ({ ...prev, cpf_cnpj: formatCPF(doc) }));
            }
        } else if (doc.length === 14) {
            if (!validateCNPJ(doc)) {
                setDocumentError('CNPJ matematicamente inválido. Verifique os dígitos numéricos.');
            } else {
                setDocumentError(null);
                setFormData((prev: any) => ({ ...prev, cpf_cnpj: formatCNPJ(doc) }));
            }
        } else {
            setDocumentError('Documento deve conter 11 dígitos (CPF) ou 14 dígitos (CNPJ).');
        }
    };

    // Consulta Automática de CNPJ com Fallback
    const handleLookupCNPJ = async () => {
        const cleanDoc = (formData.cpf_cnpj || '').replace(/\D/g, '');
        if (cleanDoc.length !== 14) {
            return showWarning('Preencha um CNPJ válido com 14 dígitos para realizar a consulta.', 'CNPJ Incompleto');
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

    // Consulta Automática de CEP via ViaCEP
    const handleLookupCEP = async () => {
        const cleanCEP = (formData.cep || '').replace(/\D/g, '');
        if (cleanCEP.length !== 8) {
            setCepError('CEP deve conter exatamente 8 dígitos.');
            return showWarning('CEP deve conter exatamente 8 dígitos numéricos.', 'CEP Invalido');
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

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Validação estrita antes do salvamento
        const doc = (formData.cpf_cnpj || '').replace(/\D/g, '');
        if (doc) {
            if (doc.length === 11 && !validateCPF(doc)) {
                setDocumentError('CPF matematicamente inválido.');
                return showError('CPF matematicamente inválido. Corrija o campo antes de salvar.', 'Validação de Documento');
            }
            if (doc.length === 14 && !validateCNPJ(doc)) {
                setDocumentError('CNPJ matematicamente inválido.');
                return showError('CNPJ matematicamente inválido. Corrija o campo antes de salvar.', 'Validação de Documento');
            }
        }

        setLoading(true);
        setIsDirty(false);

        try {
            const dataToSave = { 
                ...formData,
                phone: formData.whatsapp || formData.phone,
                whatsapp: formData.whatsapp || null,
                cpf_cnpj: formData.cpf_cnpj || null,
                cep: formData.cep || null,
                notes: formData.notes || null,
                measurements: `Calcinha: ${sizes.calcinha || 'N/A'} | Sutiã: ${sizes.sutia || 'N/A'}`,
                birth_date: formData.birth_date || null,
                email: formData.email || null,
                gender: formData.gender || null
            };

            let error;
            if (formData.id) {
                const { error: updateError } = await supabase
                    .from('customers')
                    .update(dataToSave)
                    .eq('id', formData.id);
                error = updateError;
            } else {
                const { error: insertError } = await supabase
                    .from('customers')
                    .insert([dataToSave]);
                error = insertError;
            }

            if (error) throw error;

            showSuccess('Cliente salvo com sucesso!');
            if (onSuccess) onSuccess();
        } catch (error: any) {
            console.error('Erro ao salvar cliente:', error);
            showError('Erro ao salvar cliente: ' + (error.message || 'Verifique os dados cadastrados.'));
        } finally {
            setLoading(false);
        }
    };

    const inputClassName = "mt-1 block w-full rounded-xl border border-neutral-200 bg-neutral-50 p-2.5 text-xs text-neutral-900 outline-none focus:ring-2 focus:ring-[#25D366]";

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-neutral-700">Nome Completo / Razão Social</label>
                    <input required name="name" value={formData.name} onChange={handleChange} className={inputClassName} placeholder="Ex: Maria Silva ou Empresa LTDA" />
                </div>

                {/* CPF / CNPJ */}
                <div>
                    <label className="block text-xs font-semibold text-neutral-700">CPF ou CNPJ</label>
                    <div className="relative flex items-center gap-1 mt-1">
                        <input 
                            name="cpf_cnpj" 
                            value={formData.cpf_cnpj} 
                            onChange={handleChange} 
                            onBlur={handleDocumentBlur}
                            className={`w-full rounded-xl border p-2.5 text-xs text-neutral-900 outline-none focus:ring-2 focus:ring-[#25D366] ${
                                documentError ? 'border-red-400 bg-red-50/30' : 'border-neutral-200 bg-neutral-50'
                            }`} 
                            placeholder="000.000.000-00 ou 00.000.000/0001-00" 
                        />
                        {(formData.cpf_cnpj || '').replace(/\D/g, '').length === 14 && (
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
                    <label className="block text-xs font-semibold text-neutral-700">E-mail</label>
                    <input type="email" name="email" value={formData.email} onChange={handleChange} className={inputClassName} placeholder="cliente@exemplo.com" />
                </div>

                <div>
                    <label className="block text-xs font-semibold text-neutral-700">WhatsApp / Telefone Real</label>
                    <input name="whatsapp" value={formData.whatsapp} onChange={handleChange} className={inputClassName} placeholder="(65) 99999-9999" />
                </div>

                {/* CEP */}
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

                <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-neutral-700">Endereço Completo</label>
                    <input name="address" value={formData.address} onChange={handleChange} className={inputClassName} placeholder="Rua, Número, Bairro, Cidade - UF" />
                </div>
                
                {/* Numeração Section */}
                <div className="md:col-span-2 p-4 bg-neutral-50 rounded-2xl border border-neutral-200">
                    <h3 className="text-xs font-bold text-neutral-900 mb-3">Numeração / Tamanho Preferido</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <Select 
                                label="Calcinha"
                                options={availableSizes}
                                value={sizes.calcinha}
                                onChange={(val) => {
                                    setIsDirty(true);
                                    setSizes(prev => ({ ...prev, calcinha: val }));
                                }}
                                placeholder="Selecione o tamanho"
                                icon={<Maximize2 size={18} />}
                            />
                        </div>
                        <div className="space-y-1">
                            <Select 
                                label="Sutiã"
                                options={availableSizes}
                                value={sizes.sutia}
                                onChange={(val) => {
                                    setIsDirty(true);
                                    setSizes(prev => ({ ...prev, sutia: val }));
                                }}
                                placeholder="Selecione o tamanho"
                                icon={<Maximize2 size={18} />}
                            />
                        </div>
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-semibold text-neutral-700">Data de Nascimento</label>
                    <input type="date" name="birth_date" value={formData.birth_date} onChange={handleChange} className={inputClassName} />
                </div>
                
                <div className="space-y-1">
                    <Select
                        label="Sexo"
                        options={[
                            { id: 'F', name: 'Feminino' },
                            { id: 'M', name: 'Masculino' },
                            { id: 'O', name: 'Outro' }
                        ]}
                        value={formData.gender}
                        valueType="id"
                        onChange={(val) => setFormData({ ...formData, gender: val })}
                        placeholder="Selecione"
                        icon={<Users size={18} />}
                    />
                </div>

                <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-neutral-700">Observações</label>
                    <textarea name="notes" value={formData.notes} onChange={handleChange} className={inputClassName} rows={3} />
                </div>

                <div className="md:col-span-2">
                    <label className="flex items-center gap-3 p-4 bg-neutral-50 rounded-2xl border border-neutral-200 cursor-pointer hover:bg-neutral-100 transition-colors">
                        <input 
                            type="checkbox" 
                            name="is_active" 
                            checked={formData.is_active} 
                            onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                            className="w-5 h-5 rounded border-neutral-300 text-neutral-900 focus:ring-neutral-900" 
                        />
                        <div>
                            <p className="text-xs font-bold text-neutral-900">Cliente Ativo</p>
                            <p className="text-[10px] text-neutral-500">Desative para ocultar o cliente de buscas rápidas.</p>
                        </div>
                    </label>
                </div>
            </div>

            <div className="flex justify-end pt-4">
                <button type="submit" disabled={loading} className="flex items-center gap-2 bg-neutral-900 text-white px-5 py-2.5 rounded-xl text-xs font-bold hover:bg-black transition-all shadow-md disabled:opacity-50">
                    {loading ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
                    Salvar Cliente
                </button>
            </div>
        </form>
    );
}
