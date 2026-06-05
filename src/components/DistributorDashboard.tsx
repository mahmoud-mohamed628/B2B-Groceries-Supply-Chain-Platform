/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Store, Product, Stock, Order, OrderItem, Category, OrderStatus 
} from '../types';
import { 
  Store as StoreIcon, Package, PackageOpen, ListOrdered, Check, Truck, 
  X, AlertCircle, Edit3, DollarSign, Save, ShoppingCart, RefreshCw
} from 'lucide-react';

interface DistributorDashboardProps {
  distributorStore: Store;
  products: Product[];
  stocks: Stock[];
  orders: Order[];
  onUpdateStock: (stockId: number, qty: number, price: number) => void;
  onUpdateOrderStatus: (orderId: number, status: OrderStatus) => void;
}

export default function DistributorDashboard({
  distributorStore,
  products,
  stocks,
  orders,
  onUpdateStock,
  onUpdateOrderStatus
}: DistributorDashboardProps) {

  // Active view tabs: 'orders' | 'inventory'
  const [activeTab, setActiveTab] = useState<'orders' | 'inventory'>('orders');

  // Search through physical stocks
  const [stockSearch, setStockSearch] = useState('');

  // Editing state for inventory updates
  const [editingStockId, setEditingStockId] = useState<number | null>(null);
  const [editQty, setEditQty] = useState<number>(0);
  const [editPrice, setEditPrice] = useState<number>(0);

  // Filter stocks to only show items belonging to this specific distributor
  const myStocks = useMemo(() => {
    return stocks
      .filter(s => s.distributorStoreId === distributorStore.id)
      .map(stk => {
        const prod = products.find(p => p.id === stk.productId);
        return {
          ...stk,
          product: prod
        };
      })
      .filter(stk => {
        if (!stk.product) return false;
        return stk.product.name.toLowerCase().includes(stockSearch.toLowerCase()) ||
               stk.product.brand.toLowerCase().includes(stockSearch.toLowerCase());
      });
  }, [stocks, distributorStore.id, products, stockSearch]);

  // Filter orders where this distributor is the seller
  const myOrders = useMemo(() => {
    return orders
      .filter(o => o.distributorStoreId === distributorStore.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [orders, distributorStore.id]);

  // Alert Count (stocks < minAlertQuantity)
  const alertStocksCount = useMemo(() => {
    return stocks.filter(s => s.distributorStoreId === distributorStore.id && s.quantity <= s.minAlertQuantity).length;
  }, [stocks, distributorStore.id]);

  // Total warehouse pricing value in MAD
  const totalStockValuation = useMemo(() => {
    return myStocks.reduce((sum, stk) => sum + (stk.quantity * stk.wholesalePrice), 0);
  }, [myStocks]);

  const handleStartEdit = (stock: Stock) => {
    setEditingStockId(stock.id);
    setEditQty(stock.quantity);
    setEditPrice(stock.wholesalePrice);
  };

  const handleSaveEdit = (stockId: number) => {
    onUpdateStock(stockId, editQty, editPrice);
    setEditingStockId(null);
  };

  return (
    <div className="space-y-6">
      {/* Distributor Store Profile banner */}
      <div className="bg-gradient-to-r from-indigo-700 to-slate-900 p-6 rounded-xl text-white shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 bg-indigo-500/20 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider mb-2">
            <span className="w-2 h-2 rounded-full bg-indigo-400 block animate-pulse"></span>
            Distributeur Grossiste Agréé
          </div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <StoreIcon className="text-indigo-300" /> {distributorStore.name}
          </h2>
          <p className="text-xs text-indigo-100 mt-1">
            📍 Entrepôt : {distributorStore.address} • Ville : {distributorStore.city}
          </p>
        </div>

        <div className="bg-white/10 p-3 rounded-lg text-xs space-y-1 w-full md:w-auto min-w-[180px] border border-white/5 text-slate-200">
          <div>ICE Certifié : <strong>{distributorStore.iceNumber}</strong></div>
          <div>Coordonnées GPS : <strong className="font-mono">{distributorStore.latitude.toFixed(4)}, {distributorStore.longitude.toFixed(4)}</strong></div>
        </div>
      </div>

      {/* Statistics dashboards widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
          <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Commandes Reçues</div>
          <div className="text-xl font-bold text-slate-900 mt-1">{myOrders.length}</div>
          <p className="text-[10px] text-slate-500 mt-1">Prêtes pour expédition</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
          <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Valeur Totale du Stock</div>
          <div className="text-xl font-bold text-emerald-600 mt-1">{totalStockValuation.toLocaleString('fr-FR')} MAD</div>
          <p className="text-[10px] text-slate-500 mt-1">Base prix de gros d'usine</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
          <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Alerte Ruptures</div>
          <div className="text-xl font-bold mt-1 text-red-650 flex items-center gap-1.5">
            <AlertCircle size={18} className="text-red-500 shrink-0" /> {alertStocksCount} / {myStocks.length} Articles
          </div>
          <p className="text-[10px] text-slate-500 mt-1">Au-dessous du seuil d’alerte</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
          <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Statut Logistique</div>
          <div className="text-sm font-bold text-slate-800 mt-2 bg-indigo-50 px-2 py-0.5 rounded inline-block">
            Chauffeurs Actifs : 4
          </div>
          <p className="text-[10px] text-slate-500 mt-1">Livraison urbaine en cours</p>
        </div>
      </div>

      {/* Selector Tabs */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => setActiveTab('orders')}
          className={`px-5 py-3 font-semibold text-sm transition-all focus:outline-none flex items-center gap-1.5 border-b-2 ${
            activeTab === 'orders' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <ListOrdered size={16} /> Commandes des Épicuriens ({myOrders.length})
        </button>
        <button
          onClick={() => setActiveTab('inventory')}
          className={`px-5 py-3 font-semibold text-sm transition-all focus:outline-none flex items-center gap-1.5 border-b-2 ${
            activeTab === 'inventory' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Package size={16} /> Gestion du Catalogue & Niveaux de Stock ({myStocks.length})
        </button>
      </div>

      {/* TAB CONTENT: INCOMING ORDERS */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          <h3 className="font-bold text-slate-900 text-base">Traitement logistique des commandes de réapprovisionnement</h3>

          <div className="space-y-4">
            {myOrders.map(order => {
              const isPending = order.status === 'PENDING';
              const isApproved = order.status === 'APPROVED';
              const isInTransit = order.status === 'IN_TRANSIT';
              const isDelivered = order.status === 'DELIVERED';
              
              return (
                <div key={order.id} className="bg-white border border-slate-150 rounded-xl p-5 shadow-sm space-y-4">
                  {/* Row 1: Header */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-slate-900 font-extrabold text-sm">Commande N° {order.id}</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                          order.status === 'PENDING' ? 'bg-amber-100 text-amber-800' :
                          order.status === 'APPROVED' ? 'bg-sky-100 text-sky-800' :
                          order.status === 'IN_TRANSIT' ? 'bg-indigo-150 text-indigo-800' :
                          order.status === 'DELIVERED' ? 'bg-emerald-100 text-emerald-800' :
                          order.status === 'CANCELLED' ? 'bg-red-100 text-red-800' :
                          'bg-orange-100 text-orange-850'
                        }`}>
                          {order.status === 'PENDING' && '⌛ Nouveau - À Traiter'}
                          {order.status === 'APPROVED' && '✔ Approuvé & Préparé'}
                          {order.status === 'IN_TRANSIT' && '🚚 En Transit / Livraison'}
                          {order.status === 'DELIVERED' && '📦 Livré avec Succès'}
                          {order.status === 'CANCELLED' && '❌ Commande Annulée'}
                          {order.status === 'DISPUTED' && '⚠️ Réclamation Client'}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-1">
                        Acheteur : <strong className="text-slate-700">{order.hanoutName}</strong> • Commande générée le {new Date(order.createdAt).toLocaleDateString('fr-FR', {
                          hour: '2-digit', minute: '2-digit'
                        })}
                      </p>
                    </div>

                    <div className="text-right">
                      <div className="text-sm font-black text-indigo-950">{order.totalAmount.toFixed(2)} MAD</div>
                      <div className="text-[10px] text-slate-500">Règlement : {
                        order.paymentStatus === 'PAID_ON_DELIVERY' ? 'Espèces' :
                        order.paymentStatus === 'CREDIT_30_DAYS' ? 'Crédit Hanout 30j' : 'Payé en ligne'
                      }</div>
                    </div>
                  </div>

                  {/* Row 2: List of ordered items */}
                  <div className="text-xs text-slate-600 bg-slate-50 p-3 rounded-lg space-y-1.5">
                    {order.items.map(item => (
                      <div key={item.id} className="flex justify-between items-center text-[11px]">
                        <span>• {item.productBrand} - <strong className="text-slate-800">{item.productName}</strong> ({item.productUnit})</span>
                        <span className="font-mono text-slate-700">Quantité : <strong className="text-slate-900 font-extrabold">{item.quantity}</strong></span>
                      </div>
                    ))}
                    {order.deliveryNotes && (
                      <div className="text-[10px] text-indigo-700 font-medium italic mt-2 border-t pt-1.5 bg-indigo-50/40 p-1.5 rounded">
                        🚚 Note Hanout : "{order.deliveryNotes}"
                      </div>
                    )}
                  </div>

                  {/* Row 4: Actions based on current status */}
                  <div className="flex justify-between items-center flex-wrap gap-2 pt-1 border-t border-slate-50">
                    <span className="text-[10px] text-slate-500 uppercase font-black">Changer le statut logistique :</span>
                    
                    <div className="flex gap-2.5">
                      {isPending && (
                        <>
                          <button
                            onClick={() => onUpdateOrderStatus(order.id, 'CANCELLED')}
                            className="bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold py-1.5 px-3 rounded-lg border flex items-center gap-1 select-none"
                          >
                            <X size={13} /> Refuser / Annuler
                          </button>
                          <button
                            onClick={() => onUpdateOrderStatus(order.id, 'APPROVED')}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-1.5 px-3 rounded-lg flex items-center gap-1 select-none"
                          >
                            <Check size={13} /> Approuver & Préparer
                          </button>
                        </>
                      )}

                      {isApproved && (
                        <button
                          onClick={() => onUpdateOrderStatus(order.id, 'IN_TRANSIT')}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-1.5 px-3 rounded-lg flex items-center gap-1 select-none"
                        >
                          <Truck size={13} /> Charger le camion de livraison
                        </button>
                      )}

                      {isInTransit && (
                        <button
                          onClick={() => onUpdateOrderStatus(order.id, 'DELIVERED')}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-1.5 px-3 rounded-lg flex items-center gap-1 select-none"
                        >
                          <Check size={13} /> Confirmer la livraison physique
                        </button>
                      )}

                      {isDelivered && (
                        <span className="text-[11px] text-emerald-600 font-bold flex items-center gap-1 bg-emerald-50 px-2.5 py-1 rounded">
                          ✓ Commande finalisée et livrée au Hanout
                        </span>
                      )}

                      {order.status === 'CANCELLED' && (
                        <span className="text-[11px] text-red-600 font-bold flex items-center gap-1 bg-red-50 px-2.5 py-1 rounded">
                          ✕ Commande annulée (Stock recrédité)
                        </span>
                      )}

                      {order.status === 'DISPUTED' && (
                        <span className="text-[11px] text-orange-600 font-bold flex items-center gap-1 bg-orange-50 px-2.5 py-1 rounded">
                          ⚠️ Litige en cours d'instruction admin
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {myOrders.length === 0 && (
              <div className="bg-white rounded-xl p-12 text-center border text-slate-400 text-xs">
                Aucune commande reçue à ce jour par les Hanouts marocains.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB CONTENT: PHYSICAL STOCK AND PRICE LEDGER */}
      {activeTab === 'inventory' && (
        <div className="bg-white p-6 rounded-xl border border-slate-150 shadow-sm space-y-4">
          
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Gestion d'Inventaire de votre Entrepôt</h3>
              <p className="text-xs text-slate-500 mt-1">
                Garantissez l'ajustement dynamique des stocks et des tarifs de gros de FMCG pour les détaillants marocains.
              </p>
            </div>

            <div className="relative">
              <input
                type="text"
                placeholder="Rechercher produit..."
                value={stockSearch}
                onChange={(e) => setStockSearch(e.target.value)}
                className="text-xs pl-3 pr-4 py-1.5 bg-slate-50 border rounded-lg focus:outline-none focus:border-indigo-600"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700 border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 uppercase text-[10px] tracking-wider text-slate-500 font-bold">
                  <th className="p-3">Détail Produit</th>
                  <th className="p-3">SKU / Code-barres</th>
                  <th className="p-3">Stock Physique</th>
                  <th className="p-3">Alerte Rupture Seuil</th>
                  <th className="p-3">Tarif de Gros (MAD)</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {myStocks.map(stk => {
                  if (!stk.product) return null;
                  const isEditing = editingStockId === stk.id;
                  const isLow = stk.quantity <= stk.minAlertQuantity;
                  
                  return (
                    <tr key={stk.id} className={`hover:bg-slate-50/55 transition-colors ${isLow ? 'bg-red-50/10' : ''}`}>
                      <td className="p-3">
                        <div className="font-bold text-slate-800">{stk.product.name}</div>
                        <div className="text-[10px] text-slate-400">{stk.product.brand} • {stk.product.unit}</div>
                      </td>
                      <td className="p-3 font-mono text-slate-500 text-[11px]">{stk.product.sku}</td>
                      <td className="p-3">
                        {isEditing ? (
                          <input
                            type="number"
                            value={editQty}
                            onChange={(e) => setEditQty(Math.max(0, parseInt(e.target.value) || 0))}
                            className="w-20 p-1 border rounded"
                          />
                        ) : (
                          <span className={`font-bold px-2 py-0.5 rounded ${isLow ? 'bg-red-100 text-red-800' : 'bg-slate-100 text-slate-700'}`}>
                            {stk.quantity} units
                          </span>
                        )}
                      </td>
                      <td className="p-3 font-medium text-slate-500">{stk.minAlertQuantity} units</td>
                      <td className="p-3">
                        {isEditing ? (
                          <input
                            type="number"
                            value={editPrice}
                            step="0.5"
                            onChange={(e) => setEditPrice(Math.max(0, parseFloat(e.target.value) || 0))}
                            className="w-24 p-1 border rounded"
                          />
                        ) : (
                          <strong className="text-slate-950">{stk.wholesalePrice.toFixed(2)} MAD</strong>
                        )}
                      </td>
                      <td className="p-3 text-right">
                        {isEditing ? (
                          <div className="flex justify-end gap-1.5">
                            <button
                              onClick={() => setEditingStockId(null)}
                              className="bg-slate-100 hover:bg-slate-200 text-slate-600 text-[10px] py-1 px-2.5 rounded font-bold"
                            >
                              ✕
                            </button>
                            <button
                              onClick={() => handleSaveEdit(stk.id)}
                              className="bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] py-1 px-2.5 rounded font-bold flex items-center gap-1"
                            >
                              <Save size={10} /> Sauvegarder
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleStartEdit(stk)}
                            className="text-indigo-600 hover:text-indigo-800 text-[11px] font-bold inline-flex items-center gap-1 bg-indigo-50 hover:bg-indigo-100 py-1 px-2.5 rounded"
                          >
                            <Edit3 size={11} /> Ajuster
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
