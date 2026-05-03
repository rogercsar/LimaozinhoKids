'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Search, ShoppingCart, Plus, Minus, Trash2, Truck } from 'lucide-react';
import { useDelivery } from '@/components/providers/DeliveryProvider';
import { useFinance } from '@/components/providers/FinanceProvider';
import { useAuth } from '@/components/providers/AuthProvider';
import FiscalCoupon, { TransactionReceiptData } from '@/components/pos/FiscalCoupon';
import { DeliveryFormModal, DeliveryFormData } from '@/components/delivery/DeliveryFormModal';

interface Product {
    id: string;
    name: string;
    sale_price: number;
    quantity: number;
    barcode: string;
    category?: string;
    color?: string;
    size?: string;
    categories?: { name: string };
    colors?: { name: string };
    sizes?: { name: string };
    image_url?: string;
}


interface CartItem extends Product {
    cart_id: string;
    quantity: number;
    isMimo?: boolean;
}

export default function POSPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [cart, setCart] = useState<CartItem[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(false);

    const [selectedCustomer, setSelectedCustomer] = useState('Venda Balcão');
    const [deliveryMethod, setDeliveryMethod] = useState('retirada');
    const [paymentMethod, setPaymentMethod] = useState('pix');
    const [selectedMachine, setSelectedMachine] = useState('');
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
    const { user } = useAuth();

    // Malinha Integration
    const [malinhaItems, setMalinhaItems] = useState<any[]>([]);
    const [saleSource, setSaleSource] = useState('loja'); // 'loja' or malinha item ID
    const [dbCustomers, setDbCustomers] = useState<any[]>([]);
    const [userProfile, setUserProfile] = useState<any>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch User Profile
                if (user?.id) {
                    const { data: profileData } = await supabase
                        .from('profiles')
                        .select('full_name')
                        .eq('id', user.id)
                        .single();
                    if (profileData) setUserProfile(profileData);
                }

                // Fetch Products
                const { data: productsData, error: productsError } = await supabase
                    .from('products')
                    .select('*, categories(name), colors(name), sizes(name)')
                    .gt('quantity', 0);

                
                if (productsError) throw productsError;
                if (productsData) setProducts(productsData);

                // Fetch Customers
                const { data: customersData } = await supabase
                    .from('customers')
                    .select('id, name, address, phone');
                
                if (customersData) setDbCustomers(customersData);

                // Fetch Malinha/Events
                const { data: malinhaData } = await supabase
                    .from('events_quotes')
                    .select('*')
                    .eq('status', 'active');
                
                if (malinhaData) setMalinhaItems(malinhaData);

            } catch (error) {
                console.error('POS: Error fetching data:', error);
            }
        };
        fetchData();
    }, [user]);

    const addToCart = (product: Product) => {
        setCart(prev => [
            ...prev,
            { ...product, quantity: 1, cart_id: Date.now().toString() + Math.random().toString(), isMimo: false }
        ]);
    };

    const updateQuantity = (cart_id: string, delta: number) => {
        setCart(prev => prev.map(item => {
            if (item.cart_id === cart_id) {
                const newQty = item.quantity + delta;
                return newQty > 0 ? { ...item, quantity: newQty } : item;
            }
            return item;
        }));
    };

    const removeFromCart = (cart_id: string) => {
        setCart(prev => prev.filter(item => item.cart_id !== cart_id));
    };

    const toggleMimo = (cart_id: string) => {
        setCart(prev => prev.map(item => item.cart_id === cart_id ? { ...item, isMimo: !item.isMimo } : item));
    };

    const itemsTotal = cart.reduce((acc: number, item: any) => acc + (item.isMimo ? 0 : item.sale_price * item.quantity), 0);

    const total = itemsTotal + deliveryFee;

    const filteredProducts = products.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.barcode?.includes(searchTerm)
    );

    const handleDeliveryMethodChange = (method: string) => {
        setDeliveryMethod(method);
        if (method === 'delivery') {
            const cartSummary = cart.map(i => `${i.quantity}x ${i.name}`).join(', ');
            const customerObj = dbCustomers.find(c => c.name === selectedCustomer);
            
            setDeliveryDetails(prev => ({
                customer: selectedCustomer !== 'Venda Balcão' ? selectedCustomer : (prev?.customer || ''),
                address: customerObj?.address || prev?.address || '',
                items: cartSummary,
                driverName: prev?.driverName || '',
                driverPhone: prev?.driverPhone || '',
                driverPlate: prev?.driverPlate || '',
                deliveryFee: prev?.deliveryFee || 0,
            }));
            setShowDeliveryModal(true);
        } else {
            setDeliveryDetails(null);
            setDeliveryFee(0);
        }
    };

    // Auto-update delivery details when customer changes
    useEffect(() => {
        if (selectedCustomer !== 'Venda Balcão') {
            const customerObj = dbCustomers.find(c => c.name === selectedCustomer);
            
            console.log('POS: Customer Changed', { 
                name: selectedCustomer, 
                address: customerObj?.address 
            });

            if (customerObj?.address) {
                setDeliveryDetails(prev => {
                    // Only update if current address is empty or we are specifically in delivery mode
                    if (!prev?.address || prev.address === '') {
                        return {
                            ...prev,
                            customer: selectedCustomer,
                            address: customerObj.address,
                            items: prev?.items || cart.map(i => `${i.quantity}x ${i.name}`).join(', '),
                            driverName: prev?.driverName || '',
                            driverPhone: prev?.driverPhone || '',
                            driverPlate: prev?.driverPlate || '',
                            deliveryFee: prev?.deliveryFee || 0,
                        };
                    }
                    return prev;
                });
            }
        }
    }, [selectedCustomer, dbCustomers]);




    const handleDeliverySubmit = (data: DeliveryFormData, addToTotal: boolean) => {
        setDeliveryDetails(data);
        if (addToTotal) {
            setDeliveryFee(data.deliveryFee);
        } else {
            setDeliveryFee(0);
        }
        setShowDeliveryModal(false);
        setDeliveryMethod('delivery');
    };

    const confirmPayment = async () => {
        setLoading(true);
        try {
            // 1. Save Sale to Supabase
            const customerId = dbCustomers.find(c => c.name === selectedCustomer)?.id;
            
            const { data: sale, error: saleError } = await supabase
                .from('sales')
                .insert([{
                    customer_id: customerId || null,
                    total_amount: total,
                    payment_method: paymentMethod,
                    installments: installments,
                    status: paymentMethod === 'nota' ? 'pending' : 'completed',
                    profile_id: user?.id
                }])


                .select()
                .single();

            if (saleError) throw saleError;

            // 2. Save Sale Items
            const saleItems = cart.map(item => ({
                sale_id: sale.id,
                product_id: item.id,
                quantity: item.quantity,
                unit_price: item.isMimo ? 0 : item.sale_price
            }));


            const { error: itemsError } = await supabase
                .from('sale_items')
                .insert(saleItems);

            if (itemsError) throw itemsError;

            // 2.1 Update Inventory (Decrement Stock)
            const stockUpdates = cart.map(async (item) => {
                const { data: currentProduct, error: fetchError } = await supabase
                    .from('products')
                    .select('quantity')
                    .eq('id', item.id)
                    .single();
                
                if (fetchError) {
                    console.error(`POS: Error fetching stock for product ${item.id}:`, fetchError);
                    return;
                }

                if (currentProduct) {
                    const newQuantity = Math.max(0, currentProduct.quantity - item.quantity);
                    const { error: updateError } = await supabase
                        .from('products')
                        .update({ quantity: newQuantity })
                        .eq('id', item.id);
                    
                    if (updateError) {
                        console.error(`POS: Error updating stock for product ${item.id}:`, updateError);
                    }
                }
            });

            await Promise.all(stockUpdates);



            // 3. Register Delivery if needed
            if (deliveryMethod === 'delivery' && deliveryDetails) {
                await addDelivery({
                    sale_id: sale.id,
                    customer_id: customerId || null,
                    address: deliveryDetails.address,
                    notes: deliveryDetails.items, // Saving products list in notes
                    driver_name: deliveryDetails.driverName,
                    driver_phone: deliveryDetails.driverPhone,
                    driver_plate: deliveryDetails.driverPlate,
                    delivery_fee: deliveryDetails.deliveryFee
                });
            }


            // 4. Register Financial Transaction
            const installmentData = paymentMethod === 'credito' ? Array.from({ length: installments }).map((_, i) => ({
                number: i + 1,
                value: total / installments,
                status: 'pending' as const,
                dueDate: new Date(new Date().setMonth(new Date().getMonth() + i + 1)).toISOString().split('T')[0]
            })) : undefined;

            const fullPaymentMethod = ['credito', 'debito', 'pix'].includes(paymentMethod) && selectedMachine 
                ? `${paymentMethod} - ${selectedMachine}` 
                : paymentMethod;

            await addTransaction({
                description: `Venda ${saleSource === 'loja' ? 'balcão' : 'origem: ' + saleSource}`,
                amount: total,
                type: 'income',
                category: 'Vendas',
                status: paymentMethod === 'nota' ? 'pending' : 'paid',
                date: new Date().toISOString().split('T')[0],
                customerName: selectedCustomer,
                paymentMethod: fullPaymentMethod,
            });

            // Se a entrega foi grátis pro cliente (deliveryFee state === 0) 
            // mas o custo real da corrida existe (deliveryDetails.deliveryFee > 0), lançamos a despesa.
            if (deliveryMethod === 'delivery' && deliveryDetails && deliveryFee === 0 && deliveryDetails.deliveryFee > 0) {
                await addTransaction({
                    description: `Custo de Entrega - Venda #${sale.id.slice(0, 6)} (${deliveryDetails.driverName || 'Motorista'})`,
                    amount: deliveryDetails.deliveryFee,
                    type: 'expense',
                    category: 'Despesas Operacionais',
                    status: 'paid',
                    date: new Date().toISOString().split('T')[0],
                    customerName: deliveryDetails.driverName || 'Entregador Parceiro',
                    paymentMethod: 'pix',
                });
            }

            // 5. Prepare Receipt Data
            setLastTransaction({
                id: sale.id,
                date: sale.created_at,
                items: [
                    ...cart.map(i => ({ name: `${i.name} ${i.isMimo ? '(MIMO)' : ''}`, quantity: i.quantity, price: i.isMimo ? 0 : i.sale_price })),
                    ...(deliveryFee > 0 ? [{ name: 'Taxa de Entrega', quantity: 1, price: deliveryFee }] : [])
                ],
                total: total,
                paymentMethod: paymentMethod === 'credito' ? `Crédito (${installments}x)` : fullPaymentMethod,
                customerName: selectedCustomer,
                customerPhone: dbCustomers.find(c => c.name === selectedCustomer)?.phone || '',
                sellerName: userProfile?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Sistema'
            });


            // Show Receipt and Clear Cart
            setShowReceipt(true);
            setCart([]);
            setSelectedCustomer('Venda Balcão');
            setInstallments(1);
            setSelectedMachine('');
            setShowPixModal(false);
            setDeliveryMethod('retirada');
            setDeliveryDetails(null);
            setDeliveryFee(0);
            setSaleSource('loja');

            // Refresh products to show updated stock
            const { data: updatedProducts } = await supabase.from('products').select('*, categories(name), colors(name), sizes(name)').gt('quantity', 0);

            if (updatedProducts) setProducts(updatedProducts);

        } catch (error) {
            console.error('Error processing sale:', error);
            alert('Erro ao processar venda no banco de dados.');
        } finally {
            setLoading(false);
        }
    };


    const handleCheckout = () => {
        if (cart.length === 0) return;

        if (deliveryMethod === 'delivery' && !deliveryDetails) {
            handleDeliveryMethodChange('delivery');
            return;
        }

        setLoading(true);

        if (paymentMethod === 'pix') {
            setShowPixModal(true);
        } else {
            confirmPayment();
        }
    };

    // Handle Source Change
    const handleSourceChange = (sourceId: string) => {
        setSaleSource(sourceId);
        if (sourceId === 'loja') {
            setCart([]);
            return;
        }

        const item = malinhaItems.find(i => i.id === sourceId);
        if (item) {
            // In real app, we would fetch fresh product data
            // For now mapping what's in the malinha item
            const newCart = item.products?.map((p: any) => ({
                id: p.id,
                name: p.name,
                sale_price: p.sale_price,
                quantity: 100,
                quantity_needed: p.quantity,
                barcode: '000'

            })) || [];
            setCart(newCart);
        }
    };

    return (
        <div className="flex flex-col md:flex-row min-h-[calc(100vh-7rem)] md:h-[calc(100vh-6rem)] md:min-h-0 gap-4">
            {/* Catalog Section */}
            <div className="flex-1 flex flex-col min-w-0 gap-4 bg-white p-4 rounded-xl border border-neutral-200 min-h-[500px] md:min-h-0">
                {/* Source Selector */}
                <div className="mb-2">
                    <select
                        className="w-full p-2 border border-neutral-300 rounded-lg text-sm font-medium text-neutral-900 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
                        value={saleSource}
                        onChange={(e) => handleSourceChange(e.target.value)}
                    >
                        <option value="loja">Loja (Padrão)</option>
                        {malinhaItems.map(item => (
                            <option key={item.id} value={item.id}>
                                {item.type?.toUpperCase()} - {item.title}
                            </option>
                        ))}
                    </select>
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

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 overflow-y-auto">
                    {filteredProducts.map(product => (
                        <button
                            key={product.id}
                            onClick={() => addToCart(product)}
                            className="flex flex-row md:flex-col items-center md:items-start p-3 border border-neutral-200 rounded-lg hover:bg-neutral-50 transition-colors text-left gap-3 md:gap-0 w-full"
                        >
                            <div className="h-16 w-16 md:h-24 md:w-full bg-neutral-100 rounded-md md:mb-2 flex items-center justify-center text-neutral-400 font-bold shrink-0 overflow-hidden">
                                {product.image_url ? (
                                    <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                                ) : (
                                    <span className="text-xs opacity-50">SEM FOTO</span>
                                )}
                            </div>
                            <div className="flex flex-col flex-1 min-w-0 w-full">
                                <span className="font-medium text-sm line-clamp-2 text-neutral-900 leading-tight mb-1">{product.name}</span>
                                <div className="flex flex-wrap gap-x-2 text-[10px] text-neutral-500 mb-1">
                                    {(product.colors?.name || product.color) && <span>Cor: {product.colors?.name || product.color}</span>}
                                    {(product.sizes?.name || product.size) && <span>Tam: {product.sizes?.name || product.size}</span>}
                                </div>
                                <div className="flex items-center justify-between mt-auto pt-1 border-t border-neutral-50">
                                    <span className="font-bold text-neutral-900">R$ {product.sale_price}</span>
                                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${product.quantity <= 3 ? 'bg-amber-100 text-amber-700' : 'bg-neutral-100 text-neutral-600'}`}>
                                        Estq: {product.quantity}
                                    </span>
                                </div>
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Cart Section */}
            <div className="w-full md:w-96 md:flex-none flex flex-col bg-white rounded-xl border border-neutral-200 shadow-sm overflow-hidden md:min-h-0">
                <div className="p-4 bg-neutral-50 border-b border-neutral-200 flex items-center gap-2">
                    <ShoppingCart size={20} className="text-neutral-900" />
                    <h2 className="font-bold text-neutral-900">Carrinho</h2>
                </div>

                <div className="flex-1 overflow-y-auto">
                    {/* Configurations */}
                    <div className="p-4 bg-white border-b border-neutral-200 space-y-3 shrink-0">
                    <div>
                        <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wide mb-1">Cliente</label>
                        <select
                            className="w-full p-2 border border-neutral-300 rounded-md text-sm text-neutral-900"
                            value={selectedCustomer}
                            onChange={(e) => setSelectedCustomer(e.target.value)}
                        >
                            <option value="Venda Balcão">Venda Balcão</option>
                            {dbCustomers.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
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
                                <p>Taxa: R$ {deliveryDetails.deliveryFee.toFixed(2)} ({deliveryFee > 0 ? 'Incluída no total' : 'Loja paga / Grátis'})</p>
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
                            <option value="debito">C. Débito</option>
                            <option value="nota">Nota (A Receber)</option>
                        </select>
                    </div>

                    {['credito', 'debito', 'pix'].includes(paymentMethod) && (
                        <div>
                            <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wide mb-1">Máquina / Conta</label>
                            <select
                                className="w-full p-2 border border-neutral-300 rounded-md text-sm text-neutral-900"
                                value={selectedMachine}
                                onChange={(e) => setSelectedMachine(e.target.value)}
                            >
                                <option value="">Não Identificada</option>
                                <option value="Infinity Pay">Infinity Pay</option>
                                <option value="Pagseguro">Pagseguro</option>
                            </select>
                        </div>
                    )}

                    {paymentMethod === 'credito' && (
                        <div>
                            <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wide mb-1">Parcelas</label>
                            <div className="flex gap-2 items-center flex-wrap">
                                <select
                                    value={installments}
                                    onChange={(e) => setInstallments(parseInt(e.target.value))}
                                    className="w-20 p-2 border border-neutral-300 rounded-md text-sm text-neutral-900"
                                >
                                    {[1, 2, 3, 4].map(num => (
                                        <option key={num} value={num}>{num}x</option>
                                    ))}
                                </select>
                                <span className="text-xs text-neutral-500 font-medium">
                                    R$ {(total / installments).toFixed(2)} / parcela
                                </span>
                            </div>
                        </div>
                    )}
                </div>

                <div className="p-4 space-y-4">
                    {cart.map(item => (
                        <div key={item.cart_id} className="flex flex-col gap-2 bg-white border border-neutral-100 p-2 rounded shadow-sm">
                            <div className="flex justify-between items-start">
                                <div className="flex-1 min-w-0 pr-2">
                                    <p className="text-sm font-medium text-neutral-900 line-clamp-2">{item.name}</p>
                                    <p className={`text-xs ${item.isMimo ? 'text-green-600 font-bold' : 'text-neutral-500'}`}>
                                        {item.isMimo ? 'R$ 0.00 (Mimo)' : `R$ ${item.sale_price} un.`}
                                    </p>
                                </div>
                                <div className="flex items-center gap-1 shrink-0">
                                    <button onClick={() => updateQuantity(item.cart_id, -1)} className="p-1 rounded bg-neutral-100 hover:bg-neutral-200 text-neutral-900">
                                        <Minus size={14} />
                                    </button>
                                    <span className="text-sm font-bold w-6 text-center text-neutral-900">{item.quantity}</span>
                                    <button onClick={() => updateQuantity(item.cart_id, 1)} className="p-1 rounded bg-neutral-100 hover:bg-neutral-200 text-neutral-900">
                                        <Plus size={14} />
                                    </button>
                                    <button onClick={() => removeFromCart(item.cart_id)} className="p-1 text-red-500 hover:bg-red-50 rounded ml-1">
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 mt-1 border-t border-neutral-100 pt-2">
                                <label className="flex items-center gap-2 cursor-pointer bg-neutral-50 px-2 py-1 rounded hover:bg-neutral-100 transition-colors">
                                    <input type="checkbox" checked={item.isMimo} onChange={() => toggleMimo(item.cart_id)} className="rounded border-neutral-300 text-neutral-900 focus:ring-neutral-900 w-3.5 h-3.5" />
                                    <span className="text-xs font-bold text-neutral-600">Peça de Mimo (Brinde)</span>
                                </label>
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
                </div>

                <div className="p-4 bg-neutral-50 border-t border-neutral-200 space-y-4 shrink-0">
                    <div className="flex justify-between items-center text-lg font-bold text-neutral-900">
                        <span>Total ({cart.reduce((acc: number, item: any) => acc + item.quantity, 0)} itens)</span>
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
                    if (!deliveryDetails) setDeliveryMethod('retirada'); 
                }}
                onSubmit={handleDeliverySubmit}
                initialData={deliveryDetails || {
                    customer: selectedCustomer !== 'Venda Balcão' ? selectedCustomer : '',
                    items: cart.map(i => `${i.quantity}x ${i.name}`).join(', '),
                    address: dbCustomers.find(c => c.name === selectedCustomer)?.address || '',
                    driverName: '',
                    driverPhone: '',
                    driverPlate: '',
                    deliveryFee: 0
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
