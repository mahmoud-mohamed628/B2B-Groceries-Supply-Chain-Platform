/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Store, Product, Stock, Order, OrderItem, Category, OrderStatus, PaymentStatus 
} from '../types';
import { 
  computeDistance, SEED_STORES, SEED_PRODUCTS, SEED_CATEGORIES 
} from '../data';
import { 
  ShoppingBag, MapPin, Search, Filter, Plus, Minus, Trash2, 
  Clock, CheckCircle, Truck, Package, XCircle, AlertTriangle, ChevronRight, Info
} from 'lucide-react';

interface HanoutDashboardProps {
  stores: Store[];
  products: Product[];
  stocks: Stock[];
  orders: Order[];
  onPlaceOrder: (newOrder: Order) => void;
  onCancelOrder: (orderId: number) => void;
  onRaiseDispute: (orderId: number, reason: string) => void;
  hanoutUserStore: Store;
}

export default function HanoutDashboard({
  stores,
  products,
  stocks,
  orders,
  onPlaceOrder,
  onCancelOrder,
  onRaiseDispute,
  hanoutUserStore
}: HanoutDashboardProps) {

  // Search, radius filters, selected distributor
  const [selectedCity, setSelectedCity] = useState<string>(hanoutUserStore.city);
  const [maxDistance, setMaxDistance] = useState<number>(50); // radius in KM
  const [selectedDistributorId, setSelectedDistributorId] = useState<number | null>(4); // Default to Chabi FMCG
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategorySlug, setActiveCategorySlug] = useState<string>('all');
  
  // Dashboard views: 'buy' | 'orders' | 'my-shelf'
  const [viewTab, setViewTab] = useState<'buy' | 'orders' | 'my-shelf'>('buy');

  // Shopping list cart state
  const [cart, setCart] = useState<{ [productId: number]: number }>({});
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentStatus>('PAID_ON_DELIVERY');

  // Interactive dispute trigger
  const [disputeOrderId, setDisputeOrderId] = useState<number | null>(null);
  const [disputeReason, setDisputeReason] = useState('');

  // Hanout's own store localized shelf inventory (demonstrates "gestion de son propre inventaire")
  // For the Hanout user, we pre-populate some typical on-shelf items
  const [myShelf, setMyShelf] = useState<{ [sku: string]: { qty: number; minNeeded: number } }>({
    'CD-LAIT-UHT-1L': { qty: 45, minNeeded: 50 },
    'KIRI-PORTION-24X': { qty: 8, minNeeded: 12 },
    'DARI-COUSCOUS-FIN-1KG': { qty: 3, minNeeded: 15 },
    'LESIEUR-HUILE-5L': { qty: 2, minNeeded: 10 },
    'AICHA-TOMATE-CONC-370G': { qty: 15, minNeeded: 20 },
    'SIDI-ALI-EAU-1_5L': { qty: 24, minNeeded: 30 },
  });

  // Calculate distances for all distributors
  const distributorsWithDistance = useMemo(() => {
    return stores
      .filter(s => s.type === 'DISTRIBUTOR')
      .map(dist => {
        const distance = computeDistance(
          hanoutUserStore.latitude,
          hanoutUserStore.longitude,
          dist.latitude,
          dist.longitude
        );
        return {
          ...dist,
          distance
        };
      })
      .filter(dist => {
        // City match or distance check
        const matchCity = selectedCity === 'all' || dist.city === selectedCity;
        const matchDistance = dist.distance <= maxDistance;
        return matchCity && matchDistance;
      })
      .sort((a, b) => a.distance - b.distance); // sort by proximity (closest first)
  }, [stores, hanoutUserStore, selectedCity, maxDistance]);

  // Selected distributor info
  const activeDistributor = useMemo(() => {
    return stores.find(s => s.id === selectedDistributorId) || null;
  }, [stores, selectedDistributorId]);

  // Products available at selected distributor
  const distributorProducts = useMemo(() => {
    if (!selectedDistributorId) return [];
    
    // Get all stocks for this distributor
    const distStocks = stocks.filter(s => s.distributorStoreId === selectedDistributorId);
    
    return distStocks.map(stk => {
      const prod = products.find(p => p.id === stk.productId);
      return {
        product: prod!,
        stockId: stk.id,
        availableQty: stk.quantity,
        wholesalePrice: stk.wholesalePrice,
        minAlert: stk.minAlertQuantity
      };
    }).filter(item => {
      if (!item.product) return false;
      
      const matchSearch = item.product.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.product.brand.toLowerCase().includes(searchQuery.toLowerCase());
      
      const cat = SEED_CATEGORIES.find(c => c.id === item.product.categoryId);
      const matchCategory = activeCategorySlug === 'all' || (cat && cat.slug === activeCategorySlug);
      
      return matchSearch && matchCategory;
    });
  }, [selectedDistributorId, stocks, products, searchQuery, activeCategorySlug]);

  // Cart operations
  const updateCartQty = (productId: number, change: number, availableQty: number) => {
    setCart(prev => {
      const current = prev[productId] || 0;
      const target = current + change;
      if (target <= 0) {
        const updated = { ...prev };
        delete updated[productId];
        return updated;
      }
      if (target > availableQty) {
        return prev; // Cap at available stock
      }
      return { ...prev, [productId]: target };
    });
  };

  const removeFromCart = (productId: number) => {
    setCart(prev => {
      const updated = { ...prev };
      delete updated[productId];
      return updated;
    });
  };

  const cartTotalAmount = useMemo(() => {
    return distributorProducts.reduce((sum, item) => {
      const qtyInCart = cart[item.product.id] || 0;
      return sum + (qtyInCart * item.wholesalePrice);
    }, 0);
  }, [distributorProducts, cart]);

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (Object.keys(cart).length === 0 || !selectedDistributorId) return;

    const newOrderItems: OrderItem[] = Object.keys(cart).map((prodId, idx) => {
      const productId = parseInt(prodId);
      const storeProd = distributorProducts.find(dp => dp.product.id === productId);
      return {
        id: Date.now() + idx,
        orderId: Date.now(),
        productId,
        quantity: cart[productId],
        priceAtOrder: storeProd ? storeProd.wholesalePrice : 0,
        productName: storeProd?.product.name,
        productBrand: storeProd?.product.brand,
        productUnit: storeProd?.product.unit
      };
    });

    const newOrder: Order = {
      id: Math.floor(1000 + Math.random() * 9000),
      hanoutStoreId: hanoutUserStore.id,
      distributorStoreId: selectedDistributorId,
      totalAmount: cartTotalAmount,
      status: 'PENDING',
      paymentStatus: paymentMethod,
      deliveryNotes: deliveryNotes,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      hanoutName: hanoutUserStore.name,
      distributorName: activeDistributor?.name || '',
      items: newOrderItems
    };

    onPlaceOrder(newOrder);
    setCart({});
    setDeliveryNotes('');
    setViewTab('orders');
  };

  // Restock specific item directly inside hanout shelf (local demo state)
  const adjustLocalShelf = (sku: string, qty: number) => {
    setMyShelf(prev => {
      const item = prev[sku];
      if (!item) return prev;
      return {
        ...prev,
        [sku]: { ...item, qty: Math.max(0, item.qty + qty) }
      };
    });
  };

  // Convert delivered products of orders to local inventory shelf
  const transferDeliveredToShelf = (order: Order) => {
    setMyShelf(prev => {
      const updated = { ...prev };
      order.items.forEach(item => {
        const prod = products.find(p => p.id === item.productId);
        if (prod) {
          const current = updated[prod.sku] || { qty: 0, minNeeded: 10 };
          updated[prod.sku] = {
            qty: current.qty + item.quantity,
            minNeeded: current.minNeeded
          };
        }
      });
      return updated;
    });
    alert("Produits transférés avec succès dans votre inventaire d'épicerie !");
  };

  // Submit dispute handler
  const handleDisputeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!disputeOrderId || !disputeReason.trim()) return;
    onRaiseDispute(disputeOrderId, disputeReason);
    setDisputeOrderId(null);
    setDisputeReason('');
  };

  return (
    <div className="space-y-6">
      {/* Active User Store Header Info */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 p-6 rounded-xl text-white shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 bg-emerald-500/20 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider mb-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 block animate-pulse"></span>
            Épicier Connecté : Hanout
          </div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <ShoppingBag className="text-emerald-300" /> {hanoutUserStore.name}
          </h2>
          <p className="text-xs text-emerald-100 flex items-center gap-1 mt-1">
            <MapPin size={12} /> {hanoutUserStore.address} • GPS: ({hanoutUserStore.latitude}, {hanoutUserStore.longitude})
          </p>
        </div>

        {/* Proximity / Location Info Widgets */}
        <div className="bg-white/10 p-3 rounded-lg text-xs space-y-1 w-full md:w-auto min-w-[200px] border border-white/10">
          <div className="text-emerald-250 font-semibold uppercase text-[10px] tracking-wider">Votre Base Opérationnelle</div>
          <div>Ville : <strong className="text-white">{hanoutUserStore.city}</strong></div>
          <div>Quartier : <strong className="text-white">{hanoutUserStore.neighborhood}</strong></div>
        </div>
      </div>

      {/* Primary Tab Bar */}
      <div className="flex border-b border-slate-250">
        <button
          onClick={() => setViewTab('buy')}
          className={`px-5 py-3 font-semibold text-sm transition-all focus:outline-none flex items-center gap-1.5 border-b-2 ${
            viewTab === 'buy' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <ShoppingBag size={16} /> Catalogue Distributeurs Proches
        </button>
        <button
          onClick={() => setViewTab('orders')}
          className={`px-5 py-3 font-semibold text-sm transition-all focus:outline-none flex items-center gap-1.5 border-b-2 relative ${
            viewTab === 'orders' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Clock size={16} /> Suivi des Livraisons ({orders.filter(o => o.hanoutStoreId === hanoutUserStore.id).length})
        </button>
        <button
          onClick={() => setViewTab('my-shelf')}
          className={`px-5 py-3 font-semibold text-sm transition-all focus:outline-none flex items-center gap-1.5 border-b-2 ${
            viewTab === 'my-shelf' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Package size={16} /> Mon Stock Épicerie ("Hanout Shelf")
        </button>
      </div>

      {/* TAB CONTENT: BUY / PROXIMITY GROSSISTS FILTERING */}
      {viewTab === 'buy' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Proximity Sidebar Filters */}
          <div className="lg:col-span-4 space-y-5 bg-white p-5 rounded-xl text-slate-700 border border-slate-150 shadow-sm self-start">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 border-b pb-2">
              <Filter size={16} className="text-emerald-600" /> Filtrer par Proximité
            </h3>

            {/* Geographical City selection */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Ville du Maroc</label>
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              >
                <option value="all">Toutes les villes</option>
                <option value="Casablanca">Casablanca</option>
                <option value="Marrakech">Marrakech</option>
                <option value="Rabat">Rabat</option>
              </select>
            </div>

            {/* Radius Range Slider in KM */}
            <div>
              <div className="flex justify-between items-center text-xs font-semibold text-slate-500 mb-1">
                <span className="uppercase tracking-wide">Rayon Maximal</span>
                <span className="text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded">{maxDistance} KM</span>
              </div>
              <input
                type="range"
                min="2"
                max="400"
                step="5"
                value={maxDistance}
                onChange={(e) => setMaxDistance(parseInt(e.target.value))}
                className="w-full accent-emerald-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>Proche (2 km)</span>
                <span>Régional (400 km)</span>
              </div>
            </div>

            {/* List of Distributors matching proximity */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">grossistes disponibles ({distributorsWithDistance.length})</label>
              <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
                {distributorsWithDistance.map(dist => {
                  const isSelected = dist.id === selectedDistributorId;
                  return (
                    <button
                      key={dist.id}
                      onClick={() => {
                        setSelectedDistributorId(dist.id);
                        setCart({}); // clear cart since ordering can only happen from one distributor at a time
                      }}
                      className={`w-full text-left p-2.5 rounded-lg border transition-all flex items-start gap-2.5 ${
                        isSelected 
                          ? 'border-emerald-600 bg-emerald-50/70 text-emerald-950' 
                          : 'border-slate-150 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <MapPin size={18} className={`shrink-0 mt-0.5 ${isSelected ? 'text-emerald-600' : 'text-slate-400'}`} />
                      <div className="min-w-0">
                        <div className="font-bold text-xs truncate leading-snug">{dist.name}</div>
                        <div className="text-[11px] text-slate-500 truncate mt-0.5">{dist.neighborhood}, {dist.city}</div>
                        
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className="bg-slate-200/80 text-slate-700 text-[10px] px-1.5 py-0.5 rounded font-mono font-semibold">
                            ✈ {dist.distance} KM
                          </span>
                          {!dist.isVerifiedByAdmin && (
                            <span className="bg-amber-100 text-amber-800 text-[9px] px-1 py-0.5 rounded">En attente</span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}

                {distributorsWithDistance.length === 0 && (
                  <div className="text-center py-6 text-slate-400 text-xs">
                    Aucun grossiste trouvé dans ce rayon logistique.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Catalog & Checkout Container */}
          <div className="lg:col-span-8 space-y-6">
            
            {activeDistributor ? (
              <div>
                {/* Chosen grossist header */}
                <div className="bg-white p-4 rounded-t-xl border border-b-0 border-slate-150 shadow-sm flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-emerald-600 tracking-wider">Grossiste Sélectionné</span>
                    <h3 className="font-bold text-slate-900 text-base">{activeDistributor.name}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">{activeDistributor.address}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 px-2 py-1 rounded">
                      ICE : {activeDistributor.iceNumber || 'Non applicable'}
                    </span>
                    {!activeDistributor.isVerifiedByAdmin && (
                      <div className="text-[10px] text-amber-600 font-semibold mt-1 flex items-center gap-1">
                        <AlertTriangle size={12} /> Compte Grossiste non validé
                      </div>
                    )}
                  </div>
                </div>

                {/* Sub-tabs Categories */}
                <div className="bg-[#f8fafc] border-x border-b border-slate-150 p-2 flex gap-1.5 overflow-x-auto">
                  <button
                    onClick={() => setActiveCategorySlug('all')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      activeCategorySlug === 'all' ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-200/50'
                    }`}
                  >
                    Tout le stock
                  </button>
                  {SEED_CATEGORIES.map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => setActiveCategorySlug(cat.slug)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                        activeCategorySlug === cat.slug ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-200/50'
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>

                {/* Search field */}
                <div className="bg-white border-x border-slate-150 p-3 flex gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
                    <input
                      type="text"
                      placeholder="Rechercher une marque marocaine (Dari, Aïcha, Lesieur...)"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full text-xs pl-9 pr-4 py-2 bg-slate-50 border rounded-lg focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                </div>

                {/* Product list grid */}
                <div className="bg-white border-x border-b border-slate-150 rounded-b-xl p-4 shadow-sm">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {distributorProducts.map(item => {
                      const qtyInCart = cart[item.product.id] || 0;
                      const isOutOfStock = item.availableQty <= 0;
                      return (
                        <div key={item.product.id} className="border border-slate-100 rounded-lg p-3 flex gap-3 hover:shadow-sm transition-all">
                          {item.product.imageUrl && (
                            <img 
                              src={item.product.imageUrl} 
                              alt={item.product.name} 
                              className="w-16 h-16 rounded object-cover border border-slate-100 shrink-0"
                              referrerPolicy="no-referrer"
                            />
                          )}
                          <div className="flex-1 min-w-0 flex flex-col justify-between">
                            <div>
                              <div className="flex justify-between items-start gap-1">
                                <span className="text-[10px] text-slate-400 uppercase tracking-wide leading-none">{item.product.brand}</span>
                                {item.availableQty < item.minAlert && (
                                  <span className="text-[9px] bg-red-150 text-red-700 px-1 py-0.5 rounded font-medium">Faible stock</span>
                                )}
                              </div>
                              <h4 className="font-bold text-xs text-slate-800 line-clamp-1">{item.product.name}</h4>
                              <p className="text-[10px] text-slate-500">{item.product.unit}</p>
                            </div>

                            <div className="flex justify-between items-center mt-3 pt-2 border-t border-slate-50">
                              <div>
                                <div className="text-xs font-extrabold text-slate-900">{item.wholesalePrice.toFixed(2)} MAD</div>
                                <div className="text-[9px] text-slate-400">Stock dispo: {item.availableQty} units</div>
                              </div>

                              {isOutOfStock ? (
                                <span className="bg-slate-100 text-slate-400 text-[10px] font-bold px-2.5 py-1 rounded">Rupture</span>
                              ) : (
                                <div className="flex items-center gap-2">
                                  {qtyInCart > 0 ? (
                                    <>
                                      <button 
                                        onClick={() => updateCartQty(item.product.id, -1, item.availableQty)}
                                        className="w-6 h-6 rounded bg-slate-100 text-slate-600 hover:bg-slate-200 flex items-center justify-center transition-colors"
                                      >
                                        <Minus size={13} />
                                      </button>
                                      <span className="text-xs font-extrabold text-slate-800 w-4 text-center">{qtyInCart}</span>
                                      <button 
                                        onClick={() => updateCartQty(item.product.id, 1, item.availableQty)}
                                        className="w-6 h-6 rounded bg-slate-100 text-slate-700 hover:bg-slate-200 flex items-center justify-center transition-colors"
                                        disabled={qtyInCart >= item.availableQty}
                                      >
                                        <Plus size={13} />
                                      </button>
                                    </>
                                  ) : (
                                    <button 
                                      onClick={() => updateCartQty(item.product.id, 1, item.availableQty)}
                                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold py-1 px-2.5 rounded transition-all flex items-center gap-1"
                                    >
                                      <Plus size={12} /> Ajouter
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {distributorProducts.length === 0 && (
                      <div className="col-span-1 sm:col-span-2 text-center py-12 text-slate-400 text-xs">
                        Aucun produit FMCG ne correspond au filtre pour ce distributeur.
                      </div>
                    )}
                  </div>
                </div>

                {/* Checkout Summary panel (Shows if items added) */}
                {Object.keys(cart).length > 0 && (
                  <form onSubmit={handleCheckout} className="bg-slate-900 text-white rounded-xl p-5 mt-6 shadow-md space-y-4">
                    <h3 className="font-bold text-sm tracking-tight border-b border-slate-800 pb-2 flex items-center gap-1.5 text-emerald-400">
                      <ShoppingBag size={18} /> Récapitulatif du panier d'approvisionnement
                    </h3>

                    <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                      {distributorProducts.filter(item => cart[item.product.id] > 0).map(item => {
                        const qty = cart[item.product.id];
                        return (
                          <div key={item.product.id} className="flex justify-between items-center text-xs text-slate-300">
                            <div>
                              <strong className="text-white">{item.product.name}</strong>
                              <span className="text-slate-400 block text-[10px]">{qty} x {item.wholesalePrice.toFixed(2)} MAD</span>
                            </div>
                            <div className="flex items-center gap-2.5">
                              <span className="font-mono text-white">{(qty * item.wholesalePrice).toFixed(2)} MAD</span>
                              <button 
                                type="button" 
                                onClick={() => removeFromCart(item.product.id)}
                                className="text-slate-500 hover:text-red-400 transition-colors"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="border-t border-slate-800 pt-3 flex justify-between items-center">
                      <span className="text-xs font-bold text-slate-400">Montant Total :</span>
                      <span className="text-lg font-black text-emerald-400">{cartTotalAmount.toFixed(2)} MAD</span>
                    </div>

                    {/* Delivery Notes & Payments options */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-800 pt-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                          Instructions de Livraison (Magasin/Hanout)
                        </label>
                        <textarea
                          placeholder="Ex: Près de la mosquée, livrer avant 10h..."
                          value={deliveryNotes}
                          onChange={(e) => setDeliveryNotes(e.target.value)}
                          className="w-full text-xs bg-slate-900 border border-slate-700 text-white p-2 rounded focus:border-emerald-500 focus:outline-none h-16 resize-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                          Mode de paiement proposé
                        </label>
                        <div className="space-y-1.5">
                          <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                            <input 
                              type="radio" 
                              name="payment" 
                              checked={paymentMethod === 'PAID_ON_DELIVERY'} 
                              onChange={() => setPaymentMethod('PAID_ON_DELIVERY')}
                              className="accent-emerald-500"
                            />
                            <span>Espèces à la livraison (Cash)</span>
                          </label>
                          <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                            <input 
                              type="radio" 
                              name="payment" 
                              checked={paymentMethod === 'CREDIT_30_DAYS'} 
                              onChange={() => setPaymentMethod('CREDIT_30_DAYS')}
                              className="accent-emerald-500"
                            />
                            <span className="flex items-center gap-1">Crédit Grocer 30 jours <span className="bg-emerald-500/20 text-emerald-300 text-[8px] px-1 py-0.2 rounded font-semibold">Hanout Trust</span></span>
                          </label>
                        </div>
                      </div>
                    </div>

                    {/* Submit checkout */}
                    <button
                      type="submit"
                      disabled={!activeDistributor.isVerifiedByAdmin}
                      className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-black text-xs transition-colors tracking-widest uppercase disabled:bg-slate-650 disabled:text-slate-400"
                    >
                      {activeDistributor.isVerifiedByAdmin 
                        ? "Valider la Commande d'Approvisionnement" 
                        : "Création bloquée - En cours de vérification admin"
                      }
                    </button>
                  </form>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-xl p-12 text-center border border-slate-150 shadow-sm space-y-3">
                <ShoppingBag className="text-slate-300 mx-auto" size={48} />
                <h3 className="font-bold text-slate-705">Veuillez sélectionner un grossiste de proximité</h3>
                <p className="text-slate-500 text-xs max-w-md mx-auto">
                  Sélectionnez un distributeur grossiste sur la carte/volet latéral gauche pour parcourir ses stocks disponibles de produits FMCG.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB CONTENT: TRACKING ORDERS LIST */}
      {viewTab === 'orders' && (
        <div className="space-y-4">
          <h3 className="font-bold text-slate-900 text-base mb-2">Vos commandes de réapprovisionnement</h3>
          
          <div className="space-y-4">
            {orders
              .filter(o => o.hanoutStoreId === hanoutUserStore.id)
              .map(order => {
                const isPending = order.status === 'PENDING';
                const isDelivered = order.status === 'DELIVERED';
                
                return (
                  <div key={order.id} className="bg-white border border-slate-150 rounded-xl p-5 shadow-sm space-y-4">
                    
                    {/* Order header row */}
                    <div className="flex flex-col sm:flex-row justify-between justify-items-start sm:items-center gap-2 border-b pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-extrabold text-slate-900 hover:underline cursor-pointer">
                            Commande N° {order.id}
                          </span>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                            order.status === 'PENDING' ? 'bg-amber-100 text-amber-800' :
                            order.status === 'APPROVED' ? 'bg-sky-100 text-sky-800' :
                            order.status === 'IN_TRANSIT' ? 'bg-indigo-150 text-indigo-800' :
                            order.status === 'DELIVERED' ? 'bg-emerald-100 text-emerald-800' :
                            order.status === 'CANCELLED' ? 'bg-red-100 text-red-800' :
                            'bg-orange-100 text-orange-850'
                          }`}>
                            {order.status === 'PENDING' && '⌛ En attente fournisseur'}
                            {order.status === 'APPROVED' && '✔ Validée grossiste'}
                            {order.status === 'IN_TRANSIT' && '🚚 Camion en route'}
                            {order.status === 'DELIVERED' && '📦 Livrée au Hanout'}
                            {order.status === 'CANCELLED' && '❌ Commande annulée'}
                            {order.status === 'DISPUTED' && '⚠️ Litige de livraison'}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-1">
                          Passée le {new Date(order.createdAt).toLocaleDateString('fr-FR', { 
                            hour: '2-digit', minute: '2-digit' 
                          })} chez <strong className="text-slate-700">{order.distributorName}</strong>
                        </p>
                      </div>

                      <div className="text-right sm:text-right">
                        <div className="text-sm font-black text-slate-900">{order.totalAmount.toFixed(2)} MAD</div>
                        <div className="text-[10px] text-slate-500">Paiement: {
                          order.paymentStatus === 'PAID_ON_DELIVERY' ? 'Cash à la livraison' :
                          order.paymentStatus === 'CREDIT_30_DAYS' ? 'Crédit 30 jours' : 'Payé en ligne'
                        }</div>
                      </div>
                    </div>

                    {/* Ordered items listing inside the card */}
                    <div className="text-xs text-slate-600 bg-slate-50 p-3 rounded-lg space-y-1.5">
                      {order.items.map(item => (
                        <div key={item.id} className="flex justify-between items-center text-[11px]">
                          <span>
                            • {item.productBrand} - <strong className="text-slate-800">{item.productName}</strong> ({item.productUnit})
                          </span>
                          <span className="font-mono text-slate-700">
                            Qty: <strong className="text-slate-900 font-extrabold">{item.quantity}</strong> @ {item.priceAtOrder.toFixed(2)} MAD
                          </span>
                        </div>
                      ))}
                      {order.deliveryNotes && (
                        <div className="text-[10px] text-slate-500 italic mt-2 border-t pt-1.5">
                          📝 Remarque : "{order.deliveryNotes}"
                        </div>
                      )}
                    </div>

                    {/* Operational Actions */}
                    <div className="flex flex-wrap justify-between items-center gap-2 pt-1">
                      <div>
                        {isDelivered && (
                          <button
                            onClick={() => transferDeliveredToShelf(order)}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold py-1.5 px-3 rounded-lg flex items-center gap-1"
                          >
                            <Package size={13} /> Stocker les articles dans mes rayons
                          </button>
                        )}
                      </div>

                      <div className="flex gap-2.5">
                        {isPending && (
                          <button
                            onClick={() => {
                              if (confirm("Voulez-vous vraiment annuler cette commande ? Les stocks du grossiste seront automatiquement recrédités.")) {
                                onCancelOrder(order.id);
                              }
                            }}
                            className="text-red-600 hover:text-red-700 text-xs font-semibold px-2 py-1 select-none"
                          >
                            Annuler ma commande
                          </button>
                        )}

                        {order.status === 'DELIVERED' && (
                          <button
                            onClick={() => {
                              setDisputeOrderId(order.id);
                              setDisputeReason('');
                            }}
                            className="text-amber-600 hover:text-amber-700 text-xs font-semibold px-2 py-1 select-none"
                          >
                            Signaler un litige/manquant
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

            {orders.filter(o => o.hanoutStoreId === hanoutUserStore.id).length === 0 && (
              <div className="bg-white rounded-xl p-12 text-center border border-slate-150 text-slate-400 text-xs">
                Aucune commande passée dans votre historique.
              </div>
            )}
          </div>

          {/* Dispute Overlay Modal */}
          {disputeOrderId && (
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-40">
              <div className="bg-white rounded-xl p-6 max-w-md w-full shadow-lg space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1 text-amber-600">
                    <AlertTriangle size={16} /> Déclarer un litige - Commande #{disputeOrderId}
                  </h3>
                  <button onClick={() => setDisputeOrderId(null)} className="text-slate-400 hover:text-slate-600">✕</button>
                </div>
                <form onSubmit={handleDisputeSubmit} className="space-y-4">
                  <p className="text-xs text-slate-600">
                    Saisissez l'objet du litige (produit manquant, bouteille cassée lors du déchargement, retard excessif, etc.). L'administrateur instruira le ticket de litige.
                  </p>
                  <textarea
                    required
                    placeholder="Ex: Reçu seulement 2 sachets de Couscous Dari au lieu des 5 commandés..."
                    value={disputeReason}
                    onChange={(e) => setDisputeReason(e.target.value)}
                    className="w-full text-xs p-3 border rounded-lg h-24 focus:ring-1 focus:ring-amber-500 focus:outline-none"
                  />
                  <div className="flex justify-end gap-2">
                    <button 
                      type="button" 
                      onClick={() => setDisputeOrderId(null)}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold py-2 px-4 rounded"
                    >
                      Retour
                    </button>
                    <button 
                      type="submit"
                      className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold py-2 px-4 rounded"
                    >
                      Envoyer au Support Admin
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: GROCER OWN Local Shelf Management */}
      {viewTab === 'my-shelf' && (
        <div className="bg-white p-6 rounded-xl border border-slate-150 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row justify-between justify-items-start sm:items-center gap-2">
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">Gestion d'inventaire interne de votre Épicerie</h3>
              <p className="text-xs text-slate-500 mt-1">
                Gérez les stocks actuels visibles sur les étagères de votre boutique physique pour planifier vos futures commandes.
              </p>
            </div>
            <div className="bg-emerald-50 text-emerald-800 text-xs px-2 py-1 rounded font-semibold">
              Total Produit Références : {Object.keys(myShelf).length}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {Object.keys(myShelf).map(sku => {
              const item = myShelf[sku];
              const prod = products.find(p => p.sku === sku);
              if (!prod) return null;
              
              const isWarning = item.qty < item.minNeeded;
              return (
                <div key={sku} className={`border rounded-lg p-3.5 space-y-3 transition-all ${
                  isWarning ? 'border-amber-250 bg-amber-50/20' : 'border-slate-100'
                }`}>
                  <div>
                    <span className="text-[9px] uppercase font-bold text-slate-400">{prod.brand}</span>
                    <h4 className="font-bold text-xs text-slate-800 truncate">{prod.name}</h4>
                    <span className="text-[10px] font-mono text-slate-400 mt-0.5 block">{prod.sku}</span>
                  </div>

                  <div className="flex justify-between items-center bg-white p-2 rounded border border-slate-50 text-xs">
                    <div>
                      <div className="text-[10px] text-slate-500">Stock Étagère</div>
                      <span className={`font-extrabold text-sm ${isWarning ? 'text-amber-600' : 'text-slate-800'}`}>
                        {item.qty} units
                      </span>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] text-slate-500">Seuil Requis</div>
                      <span className="font-extrabold text-slate-600">{item.minNeeded} units</span>
                    </div>
                  </div>

                  {isWarning && (
                    <div className="bg-amber-100 text-amber-900 text-[9px] p-1 rounded flex items-center gap-1">
                      <AlertTriangle size={11} /> Stock insuffisant. Prévoir un réapprovisionnement.
                    </div>
                  )}

                  <div className="flex justify-between items-center pt-2 gap-2">
                    <button
                      onClick={() => adjustLocalShelf(sku, -1)}
                      className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold py-1 rounded"
                    >
                      -1 Vente
                    </button>
                    <button
                      onClick={() => adjustLocalShelf(sku, 5)}
                      className="flex-1 bg-emerald-50 hover:bg-emerald-150 text-emerald-800 text-xs font-bold py-1 rounded"
                    >
                      +5 Ajuster
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
