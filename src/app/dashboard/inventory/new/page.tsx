import { ProductForm } from '@/components/inventory/ProductForm';

export default function NewProductPage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-neutral-900">Cadastrar Produto</h1>
                <p className="text-neutral-500">Preencha as informações abaixo.</p>
            </div>

            <ProductForm />
        </div>
    );
}
