'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Search, ShoppingCart, Plus, Minus, Trash2, Truck } from 'lucide-react';
import { useDelivery } from '@/components/providers/DeliveryProvider';
import { useFinance } from '@/components/providers/FinanceProvider';
import { FiscalCoupon, TransactionReceiptData } from '@/components/pos/FiscalCoupon';
import { DeliveryFormModal, DeliveryFormData } from '@/components/delivery/DeliveryFormModal';

interface Product {
    id: string;
    name: string;
    sale_price: number;
    stock_quantity: number;
    barcode: string;
}

interface CartItem extends Product {
    quantity: number;
}

export default function POSPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [cart, setCart] = useState<CartItem[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(false);

    const [selectedCustomer, setSelectedCustomer] = useState('Venda Balcão');
    const [deliveryMethod, setDeliveryMethod] = useState('retirada');
    const [paymentMethod, setPaymentMethod] = useState('pix');
    const [installments, setInstallments] = useState(1);
    const [showPixModal, setShowPixModal] = useState(false);

    // Delivery State
    const [showDeliveryModal, setShowDeliveryModal] = useState(false);
    const [deliveryDetails, setDeliveryDetails] = useState<DeliveryFormData | null>(null);
    const [deliveryFee, setDeliveryFee] = useState(0);

    // Receipt State
    const [showReceipt, setShowReceipt] = useState(false);
    const [lastTransaction, setLastTransaction] = useState<TransactionReceiptData | null>(null);

    // Delivery & Finance Context
    const { addDelivery } = useDelivery();
    const { addTransaction } = useFinance();

    // Mock Customers (should be fetched)
    const customers = ['Venda Balcão', 'Maria Silva', 'João Souza', 'Ana Clara'];

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const { data, error } = await supabase.from('products').select('*').gt('stock_quantity', 0);
                if (error) throw error;
                if (data) setProducts(data);
            } catch (error) {
                console.error('POS: Error fetching products, using mock data', error);
                setProducts([
                    { id: '1', name: 'Vestido Florido', sale_price: 159.90, stock_quantity: 10, barcode: '123' },
                    { id: '2', name: 'Camisa Linho', sale_price: 129.90, stock_quantity: 5, barcode: '456' },
                    { id: '3', name: 'Calça Jeans', sale_price: 189.90, stock_quantity: 8, barcode: '789' },
                ]);
            }
        };
        fetchProducts();
    }, []);

    const addToCart = (product: Product) => {
        setCart(prev => {
            const existing = prev.find(item => item.id === product.id);
            if (existing) {
                return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
            }
            return [...prev, { ...product, quantity: 1 }];
        });
    };

    const updateQuantity = (id: string, delta: number) => {
        setCart(prev => prev.map(item => {
            if (item.id === id) {
                const newQty = item.quantity + delta;
                return newQty > 0 ? { ...item, quantity: newQty } : item;
            }
            return item;
        }));
    };

    const removeFromCart = (id: string) => {
        setCart(prev => prev.filter(item => item.id !== id));
    };

    const itemsTotal = cart.reduce((acc, item) => acc + (item.sale_price * item.quantity), 0);
    const total = itemsTotal + deliveryFee;

    const filteredProducts = products.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.barcode?.includes(searchTerm)
    );

    const handleDeliveryMethodChange = (method: string) => {
        setDeliveryMethod(method);
        if (method === 'delivery') {
            // Pre-fill modal with current data if possible
            setDeliveryDetails(prev => ({
                customer: selectedCustomer !== 'Venda Balcão' ? selectedCustomer : '',
                address: '',
                items: cart.map(i => `${i.quantity}x ${i.name}`).join(', '),
                driverName: '',
                driverPhone: '',
                driverPlate: '',
                deliveryFee: 0,
                ...prev
            }));
            setShowDeliveryModal(true);
        } else {
            setDeliveryDetails(null);
            setDeliveryFee(0);
        }
    };

    const handleDeliverySubmit = (data: DeliveryFormData, addToTotal: boolean) => {
        setDeliveryDetails(data);
        if (addToTotal) {
            setDeliveryFee(data.deliveryFee);
        } else {
            setDeliveryFee(0);
        }
        setShowDeliveryModal(false);
        // Force delivery method to remain selected
        setDeliveryMethod('delivery');
    };

    const confirmPayment = () => {
        if (deliveryMethod === 'delivery' && deliveryDetails) {
            addDelivery({
                customer: deliveryDetails.customer,
                address: deliveryDetails.address,
                items: deliveryDetails.items,
                driverName: deliveryDetails.driverName,
                driverPhone: deliveryDetails.driverPhone,
                driverPlate: deliveryDetails.driverPlate,
                deliveryFee: deliveryDetails.deliveryFee
            });
        }

        // Register Transaction
        const installmentData = paymentMethod === 'credito' ? Array.from({ length: installments }).map((_, i) => ({
            number: i + 1,
            value: total / installments,
            status: 'pending' as const,
            dueDate: new Date(new Date().setMonth(new Date().getMonth() + i + 1)).toISOString().split('T')[0]
        })) : undefined;

        addTransaction({
            description: `Venda ${saleSource === 'loja' ? 'balcão' : malinhaItems.find(i => i.id === saleSource)?.type + ': ' + malinhaItems.find(i => i.id === saleSource)?.title} - ${selectedCustomer}`,
            amount: total,
            type: 'income',
            category: 'Vendas',
            status: paymentMethod === 'nota' ? 'pending' : 'paid',
            date: new Date().toISOString().split('T')[0],
            customerName: selectedCustomer,
            paymentMethod,
            installments: installmentData,
            // source source source...
        });

        // Prepare Receipt Data
        setLastTransaction({
            id: Date.now().toString(),
            date: new Date().toISOString(),
            items: [
                ...cart.map(i => ({ name: i.name, quantity: i.quantity, price: i.sale_price })),
                ...(deliveryFee > 0 ? [{ name: 'Taxa de Entrega', quantity: 1, price: deliveryFee }] : [])
            ],
            total: total,
            paymentMethod: paymentMethod,
            customerName: selectedCustomer
        });

        // Show Receipt and Clear Cart
        setShowReceipt(true);
        setCart([]);
        setSelectedCustomer('Venda Balcão');
        setInstallments(1);
        setShowPixModal(false);
        setLoading(false);
        setDeliveryMethod('retirada');
        setDeliveryDetails(null);
        setDeliveryFee(0);
        setSaleSource('loja');
    };

    const handleCheckout = () => {
        if (cart.length === 0) return;

        // If delivery selected but no details, force modal
        if (deliveryMethod === 'delivery' && !deliveryDetails) {
            handleDeliveryMethodChange('delivery');
            return;
        }

        setLoading(true);

        // Simulate checkout process
        setTimeout(() => {
            if (paymentMethod === 'pix') {
                setShowPixModal(true);
            } else {
                confirmPayment();
            }
        }, 500);
    };

    // Malinha Integration
    const [malinhaItems, setMalinhaItems] = useState([
        { id: 'event-1', type: 'Evento', title: 'Aniversário Maria', products: [{ id: '1', name: 'Vestido Florido', sale_price: 159.90, quantity: 2 }] },
        { id: 'quote-1', type: 'Orçamento', title: 'Casamento João', products: [{ id: '2', name: 'Camisa Linho', sale_price: 129.90, quantity: 5 }] }
    ]);
    const [saleSource, setSaleSource] = useState('loja'); // 'loja' or malinha item ID

    // ... existing useEffect ...

    // Handle Source Change
    const handleSourceChange = (sourceId: string) => {
        setSaleSource(sourceId);
        if (sourceId === 'loja') {
            setCart([]);
            return;
        }

        const item = malinhaItems.find(i => i.id === sourceId);
        if (item) {
            // Populate cart with item products
            // We map the mock products to the Cart structure.
            // In real app, we would fetch fresh product data to ensure prices/stock are correct
            const newCart = item.products.map(p => ({
                id: p.id,
                name: p.name,
                sale_price: p.sale_price,
                stock_quantity: 100, // mock stock
                quantity: p.quantity,
                barcode: '000'
            }));
            setCart(newCart);
            // Optionally set customer if available in Malinha item
            if (item.title.includes('Maria')) setSelectedCustomer('Maria Silva');
            if (item.title.includes('João')) setSelectedCustomer('João Souza');
        }
    };

    return (
        <div className="flex flex-col md:flex-row h-[calc(100vh-6rem)] gap-4">
            {/* Catalog Section */}
            <div className="flex-1 flex flex-col gap-4 bg-white p-4 rounded-xl border border-neutral-200">
                {/* Source Selector */}
                <div className="flex gap-2 mb-2 p-1.5 bg-neutral-100 rounded-lg overflow-x-auto">
                    <button
                        onClick={() => handleSourceChange('loja')}
                        className={`flex-1 px-3 py-2 text-sm font-medium rounded-md whitespace-nowrap transition-all ${saleSource === 'loja' ? 'bg-white shadow text-neutral-900 border border-neutral-200' : 'text-neutral-500 hover:text-neutral-900'
                            }`}
                    >
                        Loja (Padrão)
                    </button>
                    {malinhaItems.map(item => (
                        <button
                            key={item.id}
                            onClick={() => handleSourceChange(item.id)}
                            className={`flex-1 px-3 py-2 text-sm font-medium rounded-md whitespace-nowrap transition-all ${saleSource === item.id ? 'bg-white shadow text-neutral-900 border border-neutral-200' : 'text-neutral-500 hover:text-neutral-900'
                                }`}
                        >
                            <span className={`mr-2 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${item.type === 'Evento' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                                {item.type}
                            </span>
                            {item.title}
                        </button>
                    ))}
                </div>

                <div className="relative">
                    <Search className="absolute left-3 top-3 text-neutral-500" size={20} />
                    <input
                        type="text"
                        placeholder="Buscar produto ou código de barras..."
                        className="w-full pl-10 pr-4 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900 text-neutral-900 placeholder:text-neutral-500"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 overflow-y-auto">
                    {filteredProducts.map(product => (
                        <button
                            key={product.id}
                            onClick={() => addToCart(product)}
                            className="flex flex-col items-start p-3 border border-neutral-200 rounded-lg hover:bg-neutral-50 transition-colors text-left"
                        >
                            <div className="h-24 w-full bg-neutral-100 rounded-md mb-2 flex items-center justify-center text-neutral-400 font-bold">
                                {/* Placeholder Image */}
                                P
                            </div>
                            <span className="font-medium text-sm line-clamp-2 text-neutral-900">{product.name}</span>
                            <span className="font-bold text-neutral-900">R$ {product.sale_price}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Cart Section */}
            <div className="w-full md:w-96 flex flex-col bg-white rounded-xl border border-neutral-200 shadow-sm overflow-hidden">
                <div className="p-4 bg-neutral-50 border-b border-neutral-200 flex items-center gap-2">
                    <ShoppingCart size={20} className="text-neutral-900" />
                    <h2 className="font-bold text-neutral-900">Carrinho</h2>
                </div>

                {/* Configurations */}
                <div className="p-4 bg-white border-b border-neutral-200 space-y-3">
                    <div>
                        <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wide mb-1">Cliente</label>
                        <select
                            className="w-full p-2 border border-neutral-300 rounded-md text-sm text-neutral-900"
                            value={selectedCustomer}
                            onChange={(e) => setSelectedCustomer(e.target.value)}
                        >
                            {customers.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wide mb-1">Entrega</label>
                        <div className="flex gap-2">
                            <button
                                onClick={() => handleDeliveryMethodChange('retirada')}
                                className={`flex-1 py-1.5 text-xs font-medium rounded border ${deliveryMethod === 'retirada' ? 'bg-neutral-900 text-white border-neutral-900' : 'bg-white text-neutral-600 border-neutral-300'}`}
                            >
                                Retirada (Mãos)
                            </button>
                            <button
                                onClick={() => handleDeliveryMethodChange('delivery')}
                                className={`flex-1 py-1.5 text-xs font-medium rounded border ${deliveryMethod === 'delivery' ? 'bg-neutral-900 text-white border-neutral-900' : 'bg-white text-neutral-600 border-neutral-300'}`}
                            >
                                Delivery
                            </button>
                        </div>
                        {deliveryMethod === 'delivery' && deliveryDetails && (
                            <div className="mt-2 p-2 bg-neutral-50 rounded border border-neutral-100 text-xs text-neutral-600">
                                <div className="flex justify-between items-center mb-1">
                                    <span className="font-bold">Detalhes da Entrega</span>
                                    <button onClick={() => setShowDeliveryModal(true)} className="text-blue-600 hover:underline">Editar</button>
                                </div>
                                <p className="truncate">End: {deliveryDetails.address}</p>
                                <p>Taxa: R$ {deliveryDetails.deliveryFee.toFixed(2)} ({deliveryFee > 0 ? 'Incluída no total' : 'Cliente paga'})</p>
                            </div>
                        )}
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wide mb-1">Pagamento</label>
                        <select
                            className="w-full p-2 border border-neutral-300 rounded-md text-sm text-neutral-900"
                            value={paymentMethod}
                            onChange={(e) => setPaymentMethod(e.target.value)}
                        >
                            <option value="pix">Pix</option>
                            <option value="dinheiro">Dinheiro</option>
                            <option value="credito">C. Crédito</option>
                            <option value="pix">Pix</option>
                            <option value="dinheiro">Dinheiro</option>
                            <option value="credito">C. Crédito</option>
                            <option value="debito">C. Débito</option>
                            <option value="nota">Nota (A Receber)</option>
                        </select>
                    </div>
                    {paymentMethod === 'credito' && (
                        <div>
                            <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wide mb-1">Parcelas</label>
                            <div className="flex gap-2 items-center">
                                <input
                                    type="number"
                                    min="1"
                                    max="12"
                                    value={installments}
                                    onChange={(e) => setInstallments(parseInt(e.target.value))}
                                    className="w-20 p-2 border border-neutral-300 rounded-md text-sm text-neutral-900"
                                />
                                <span className="text-xs text-neutral-500 font-medium">
                                    {installments}x de R$ {(total / installments).toFixed(2)}
                                </span>
                            </div>
                        </div>
                    )}
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {cart.map(item => (
                        <div key={item.id} className="flex justify-between items-center">
                            <div className="flex-1">
                                <p className="text-sm font-medium text-neutral-900">{item.name}</p>
                                <p className="text-xs text-neutral-500">R$ {item.sale_price} un.</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <button onClick={() => updateQuantity(item.id, -1)} className="p-1 rounded bg-neutral-100 hover:bg-neutral-200 text-neutral-900">
                                    <Minus size={14} />
                                </button>
                                <span className="text-sm font-bold w-4 text-center text-neutral-900">{item.quantity}</span>
                                <button onClick={() => updateQuantity(item.id, 1)} className="p-1 rounded bg-neutral-100 hover:bg-neutral-200 text-neutral-900">
                                    <Plus size={14} />
                                </button>
                                <button onClick={() => removeFromCart(item.id)} className="p-1 text-red-500 hover:bg-red-50 rounded ml-1">
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                    ))}
                    {deliveryFee > 0 && (
                        <div className="flex justify-between items-center bg-blue-50 p-2 rounded border border-blue-100">
                            <div className="flex items-center gap-2">
                                <Truck size={16} className="text-blue-600" />
                                <p className="text-sm font-medium text-blue-900">Taxa de Entrega</p>
                            </div>
                            <span className="text-sm font-bold text-blue-900">R$ {deliveryFee.toFixed(2)}</span>
                        </div>
                    )}
                    {cart.length === 0 && (
                        <div className="text-center text-neutral-500 py-10 font-medium">Carrinho vazio</div>
                    )}
                </div>

                <div className="p-4 bg-neutral-50 border-t border-neutral-200 space-y-4">
                    <div className="flex justify-between items-center text-lg font-bold text-neutral-900">
                        <span>Total ({cart.reduce((acc, item) => acc + item.quantity, 0)} itens)</span>
                        <span>R$ {total.toFixed(2)}</span>
                    </div>
                    <button
                        onClick={handleCheckout}
                        disabled={cart.length === 0 || loading}
                        className="w-full bg-neutral-900 text-white py-3 rounded-lg font-bold hover:bg-neutral-800 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? 'Processando...' : 'Finalizar Venda'}
                    </button>
                </div>
            </div>

            {/* Pix Modal */}
            {showPixModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowPixModal(false)} />
                    <div className="relative bg-white rounded-xl shadow-xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in-95">
                        <div className="p-6 text-center space-y-4">
                            <h3 className="text-xl font-bold text-neutral-900">Pagamento via Pix</h3>
                            <p className="text-sm text-neutral-500">Escaneie o QR Code abaixo para pagar</p>

                            <div className="flex justify-center p-4 bg-white border border-neutral-200 rounded-lg">
                                {/* Using an image for now as react-qr-code might need client-side only handling or we can use it if we import it */}
                                <img
                                    src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=00020126580014BR.GOV.BCB.PIX0136123e4567-e89b-12d3-a456-426614174000520400005303986540${total.toFixed(2).replace('.', '')}5802BR5913Renda Cafe6008Brasilia62070503***6304`}
                                    alt="Pix QR Code"
                                    className="w-48 h-48"
                                />
                            </div>

                            <div className="space-y-2">
                                <p className="font-bold text-2xl text-neutral-900">R$ {total.toFixed(2)}</p>
                                <button className="text-sm text-blue-600 font-medium hover:underline">
                                    Copiar código Pix
                                </button>
                            </div>

                            <div className="grid grid-cols-2 gap-3 pt-2">
                                <button
                                    onClick={() => { setShowPixModal(false); setLoading(false); }}
                                    className="px-4 py-2 border border-neutral-300 rounded-lg text-neutral-700 font-medium hover:bg-neutral-50"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={confirmPayment}
                                    className="px-4 py-2 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700"
                                >
                                    Confirmar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Delivery Modal */}
            <DeliveryFormModal
                isOpen={showDeliveryModal}
                onClose={() => {
                    setShowDeliveryModal(false);
                    if (!deliveryDetails) setDeliveryMethod('retirada'); // Revert if cancelled and no data
                }}
                onSubmit={handleDeliverySubmit}
                initialData={deliveryDetails || {
                    customer: selectedCustomer !== 'Venda Balcão' ? selectedCustomer : '',
                    items: cart.map(i => `${i.quantity}x ${i.name}`).join(', '),
                }}
            />

            {/* Fiscal Coupon Modal */}
            {lastTransaction && (
                <FiscalCoupon
                    isOpen={showReceipt}
                    onClose={() => setShowReceipt(false)}
                    data={lastTransaction}
                />
            )}
        </div>
    );
}
