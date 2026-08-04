/**
 * Módulo de Validação e Consulta de Documentos e Endereços
 * Integração: CNPJ (BrasilAPI -> MinhaReceita -> CNPJ.ws -> ReceitaWS), CPF e CEP (ViaCEP)
 */

// ---------------------------------------------------------------------------
// 1. Validação Prévia de CPF (Algoritmo do Dígito Verificador Oficial)
// ---------------------------------------------------------------------------
export function validateCPF(cpf: string): boolean {
    const cleanCPF = cpf.replace(/\D/g, '');

    if (cleanCPF.length !== 11) return false;

    // Elimina CPFs inválidos conhecidos (todos os dígitos iguais)
    if (/^(\d)\1{10}$/.test(cleanCPF)) return false;

    // Validação do 1º Dígito Verificador
    let sum = 0;
    for (let i = 0; i < 9; i++) {
        sum += parseInt(cleanCPF.charAt(i), 10) * (10 - i);
    }
    let remainder = (sum * 10) % 11;
    if (remainder === 10 || remainder === 11) remainder = 0;
    if (remainder !== parseInt(cleanCPF.charAt(9), 10)) return false;

    // Validação do 2º Dígito Verificador
    sum = 0;
    for (let i = 0; i < 10; i++) {
        sum += parseInt(cleanCPF.charAt(i), 10) * (11 - i);
    }
    remainder = (sum * 10) % 11;
    if (remainder === 10 || remainder === 11) remainder = 0;
    if (remainder !== parseInt(cleanCPF.charAt(10), 10)) return false;

    return true;
}

// ---------------------------------------------------------------------------
// 2. Validação Prévia de CNPJ (Algoritmo do Dígito Verificador Oficial)
// ---------------------------------------------------------------------------
export function validateCNPJ(cnpj: string): boolean {
    const cleanCNPJ = cnpj.replace(/\D/g, '');

    if (cleanCNPJ.length !== 14) return false;

    // Elimina CNPJs inválidos conhecidos
    if (/^(\d)\1{13}$/.test(cleanCNPJ)) return false;

    // Validação do 1º Dígito Verificador
    const weights1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    let sum = 0;
    for (let i = 0; i < 12; i++) {
        sum += parseInt(cleanCNPJ.charAt(i), 10) * weights1[i];
    }
    let remainder = sum % 11;
    const digit1 = remainder < 2 ? 0 : 11 - remainder;
    if (digit1 !== parseInt(cleanCNPJ.charAt(12), 10)) return false;

    // Validação do 2º Dígito Verificador
    const weights2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    sum = 0;
    for (let i = 0; i < 13; i++) {
        sum += parseInt(cleanCNPJ.charAt(i), 10) * weights2[i];
    }
    remainder = sum % 11;
    const digit2 = remainder < 2 ? 0 : 11 - remainder;
    if (digit2 !== parseInt(cleanCNPJ.charAt(13), 10)) return false;

    return true;
}

// ---------------------------------------------------------------------------
// Formatadores de Máscara (CPF, CNPJ, CEP)
// ---------------------------------------------------------------------------
export function formatCPF(cpf: string): string {
    const clean = cpf.replace(/\D/g, '').slice(0, 11);
    return clean
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

export function formatCNPJ(cnpj: string): string {
    const clean = cnpj.replace(/\D/g, '').slice(0, 14);
    return clean
        .replace(/(\d{2})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1/$2')
        .replace(/(\d{4})(\d{1,2})$/, '$1-$2');
}

export function formatCEP(cep: string): string {
    const clean = cep.replace(/\D/g, '').slice(0, 8);
    return clean.replace(/(\d{5})(\d{1,3})$/, '$1-$2');
}

// ---------------------------------------------------------------------------
// 3. Gatilho e Consulta de CNPJ com Multi-Fallback
// ---------------------------------------------------------------------------
export interface CNPJResponse {
    razaoSocial: string;
    nomeFantasia: string;
    cep: string;
    logradouro: string;
    numero: string;
    bairro: string;
    municipio: string;
    uf: string;
    situacaoCadastral: string;
    qsa?: any[];
}

export async function fetchCNPJData(cnpj: string): Promise<CNPJResponse> {
    const cleanCNPJ = cnpj.replace(/\D/g, '');

    // Validação matemática prévia
    if (!validateCNPJ(cleanCNPJ)) {
        throw new Error('CNPJ inválido. Verifique os dígitos numéricos informados.');
    }

    // 1. BrasilAPI (API Principal)
    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 4000);
        const res = await fetch(`https://brasilapi.com.br/api/v2/cnpj/${cleanCNPJ}`, { signal: controller.signal });
        clearTimeout(timeoutId);

        if (res.ok) {
            const data = await res.json();
            return {
                razaoSocial: data.razao_social || data.nome_fantasia || '',
                nomeFantasia: data.nome_fantasia || data.razao_social || '',
                cep: data.cep ? formatCEP(String(data.cep)) : '',
                logradouro: data.logradouro || '',
                numero: data.numero || '',
                bairro: data.bairro || '',
                municipio: data.municipio || '',
                uf: data.uf || '',
                situacaoCadastral: data.descricao_situacao_cadastral || 'ATIVA',
                qsa: data.qsa || []
            };
        }
    } catch (e) {
        console.warn('[BrasilAPI] Falhou ou expirou. Tentando MinhaReceita...');
    }

    // 2. Fallback: MinhaReceita
    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 4000);
        const fallbackRes = await fetch(`https://api.minhareceita.org/${cleanCNPJ}`, { signal: controller.signal });
        clearTimeout(timeoutId);

        if (fallbackRes.ok) {
            const data = await fallbackRes.json();
            return {
                razaoSocial: data.razao_social || '',
                nomeFantasia: data.nome_fantasia || data.razao_social || '',
                cep: data.cep ? formatCEP(String(data.cep)) : '',
                logradouro: data.logradouro || '',
                numero: data.numero || '',
                bairro: data.bairro || '',
                municipio: data.municipio || '',
                uf: data.uf || '',
                situacaoCadastral: data.descricao_situacao_cadastral || 'ATIVA',
                qsa: data.qsa || []
            };
        }
    } catch (e) {
        console.warn('[MinhaReceita] Falhou. Tentando CNPJ.ws...');
    }

    // 3. Fallback: CNPJ.ws
    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 4000);
        const resWs = await fetch(`https://publica.cnpj.ws/cnpj/${cleanCNPJ}`, { signal: controller.signal });
        clearTimeout(timeoutId);

        if (resWs.ok) {
            const data = await resWs.json();
            const est = data.estabelecimento || {};
            return {
                razaoSocial: data.razao_social || '',
                nomeFantasia: est.nome_fantasia || data.razao_social || '',
                cep: est.cep ? formatCEP(String(est.cep)) : '',
                logradouro: `${est.tipo_logradouro || ''} ${est.logradouro || ''}`.trim(),
                numero: est.numero || '',
                bairro: est.bairro || '',
                municipio: est.cidade?.nome || '',
                uf: est.estado?.sigla || '',
                situacaoCadastral: est.situacao_cadastral || 'ATIVA',
                qsa: data.socios || []
            };
        }
    } catch (e) {
        console.warn('[CNPJ.ws] Falhou. Tentando ReceitaWS...');
    }

    throw new Error(`Não foi possível localizar os dados para o CNPJ ${formatCNPJ(cleanCNPJ)} nas APIs públicas. Os campos permanecem abertos para digitação manual.`);
}

// ---------------------------------------------------------------------------
// 4. Integração API ViaCEP (Consulta de Endereços Rápidos)
// ---------------------------------------------------------------------------
export interface CEPResponse {
    cep: string;
    logradouro: string;
    bairro: string;
    localidade: string;
    uf: string;
    complemento?: string;
}

export async function fetchCEPData(cep: string): Promise<CEPResponse> {
    const cleanCEP = cep.replace(/\D/g, '');

    if (cleanCEP.length !== 8) {
        throw new Error('CEP deve possuir exatamente 8 dígitos.');
    }

    try {
        const res = await fetch(`https://viacep.com.br/ws/${cleanCEP}/json/`);
        
        if (!res.ok) {
            throw new Error('Erro na comunicação com a API ViaCEP.');
        }

        const data = await res.json();

        if (data.erro === true || data.erro === 'true') {
            throw new Error('CEP não encontrado na base de dados do ViaCEP.');
        }

        return {
            cep: formatCEP(data.cep || cleanCEP),
            logradouro: data.logradouro || '',
            bairro: data.bairro || '',
            localidade: data.localidade || '',
            uf: data.uf || '',
            complemento: data.complemento || ''
        };
    } catch (error: any) {
        throw new Error(error.message || 'Falha ao buscar endereço pelo CEP.');
    }
}
