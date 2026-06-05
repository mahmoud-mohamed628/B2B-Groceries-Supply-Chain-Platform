/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  SEED_USERS, SEED_STORES, SEED_PRODUCTS, SEED_STOCKS, SEED_ORDERS 
} from './data';
import { User, Store, Product, Stock, Order, Dispute, OrderStatus } from './types';
import HanoutDashboard from './components/HanoutDashboard';
import DistributorDashboard from './components/DistributorDashboard';
import AdminDashboard from './components/AdminDashboard';
import ArchitectureDoc from './components/ArchitectureDoc';
import { 
  Users, Layers, Settings, ShieldAlert, Award, FileText, Smartphone, Laptop
} from 'lucide-react';

export default function App() {
  // Base State for Simulating MySQL persistence
  const [usersState, setUsersState] = useState<User[]>(SEED_USERS);
  const [storesState, setStoresState] = useState<Store[]>(SEED_STORES);
  const [stocksState, setStocksState] = useState<Stock[]>(SEED_STOCKS);
  const [ordersState, setOrdersState] = useState<Order[]>(SEED_ORDERS);
  const [disputesState, setDisputesState] = useState<Dispute[]>([
    {
      id: 501,
      orderId: 1001,
      reason: "Bouteilles de Sidi Ali endommagées",
      status: "OPEN",
      createdAt: "2026-05-29T11:00:00Z",
      description: "Le carton de boissons a été mouillé pendant la livraison. 3 bouteilles sont cassées."
    }
  ]);

  // Unified State Stores for Active App simulation view
  // Tab types: 'doc' (Tech proposal) | 'app' (Interactive Simulator client workspace)
  const [activeSegment, setActiveSegment] = useState<'app' | 'doc'>('app');

  // Active Personas Simulation (Simulated Redux Auth Token Roles)
  const [activeUserId, setActiveUserId] = useState<number>(2); // Default to Youssef (Hanout)

  // Responsive device simulator framing
  const [isMobileFrame, setIsMobileFrame] = useState<boolean>(false);

  // Computed Context values
  const currentUser = usersState.find(u => u.id === activeUserId)!;
  
  // Find stores associated with active personas
  const currentStore = storesState.find(s => s.ownerId === currentUser.id);

  // Hanout user store instance (constantly resolved for grocer viewpoints)
  const defaultHanoutStore = storesState.find(s => s.type === 'HANOUT' && s.ownerId === 2)!;

  // 1. Action: Place Order Checkout & Reserve Stock counts instantly
  const handlePlaceOrder = (newOrder: Order) => {
    // Save order
    setOrdersState(prev => [newOrder, ...prev]);

    // Reserve physical stock by decrementing
    setStocksState(prev => {
      return prev.map(stk => {
        const item = newOrder.items.find(i => i.productId === stk.productId);
        if (item && stk.distributorStoreId === newOrder.distributorStoreId) {
          return {
            ...stk,
            quantity: Math.max(0, stk.quantity - item.quantity)
          };
        }
        return stk;
      });
    });
  };

  // 2. Action: Cancel Order (releases stock count reservation)
  const handleCancelOrder = (orderId: number) => {
    setOrdersState(prev => {
      return prev.map(o => {
        if (o.id === orderId) {
          // If already cancelled, do nothing
          if (o.status === 'CANCELLED') return o;

          // Restore warehouse stocks
          setStocksState(sPrev => {
            return sPrev.map(stk => {
              const item = o.items.find(i => i.productId === stk.productId);
              if (item && stk.distributorStoreId === o.distributorStoreId) {
                return {
                  ...stk,
                  quantity: stk.quantity + item.quantity
                };
              }
              return stk;
            });
          });

          return { ...o, status: 'CANCELLED', updatedAt: new Date().toISOString() };
        }
        return o;
      });
    });
  };

  // 3. Action: Update Order Status chronologically
  const handleUpdateOrderStatus = (orderId: number, status: OrderStatus) => {
    setOrdersState(prev => {
      return prev.map(o => {
        if (o.id === orderId) {
          // Handle cancellation directly from supplier
          if (status === 'CANCELLED' && o.status !== 'CANCELLED') {
            // Restore inventory
            setStocksState(sPrev => {
              return sPrev.map(stk => {
                const item = o.items.find(i => i.productId === stk.productId);
                if (item && stk.distributorStoreId === o.distributorStoreId) {
                  return {
                    ...stk,
                    quantity: stk.quantity + item.quantity
                  };
                }
                return stk;
              });
            });
          }
          return { ...o, status, updatedAt: new Date().toISOString() };
        }
        return o;
      });
    });
  };

  // 4. Action: Adjust Distributor stock ledger manually from supplier dashboard
  const handleUpdateStock = (stockId: number, quantity: number, price: number) => {
    setStocksState(prev => {
      return prev.map(stk => {
        if (stk.id === stockId) {
          return { ...stk, quantity, wholesalePrice: price };
        }
        return stk;
      });
    });
  };

  // 5. Action: Raise Dispute Ticket (Hanout declaring cargo damage)
  const handleRaiseDispute = (orderId: number, reason: string) => {
    const newDispute: Dispute = {
      id: Math.floor(500 + Math.random() * 500),
      orderId,
      reason,
      status: 'OPEN',
      createdAt: new Date().toISOString(),
      description: reason
    };
    
    setDisputesState(prev => [newDispute, ...prev]);
    
    // Set order status to disputed
    setOrdersState(prev => {
      return prev.map(o => {
        if (o.id === orderId) {
          return { ...o, status: 'DISPUTED', updatedAt: new Date().toISOString() };
        }
        return o;
      });
    });

    alert("Litige transmis avec succès à l'administration de Maghreb Supply. Un médiateur va examiner votre dossier.");
  };

  // 6. Action: Resolve Dispute & Arbitration resolution by System Admin
  const handleResolveDispute = (disputeId: number) => {
    setDisputesState(prev => {
      return prev.map(d => {
        if (d.id === disputeId) {
          return { ...d, status: 'RESOLVED' };
        }
        return d;
      });
    });
    
    // Switch the linked order status to resolved (represented as APPROVED or DELIVERED)
    const linkedDispute = disputesState.find(d => d.id === disputeId);
    if (linkedDispute) {
      setOrdersState(prev => {
        return prev.map(o => {
          if (o.id === linkedDispute.orderId) {
            return { ...o, status: 'DELIVERED', updatedAt: new Date().toISOString() };
          }
          return o;
        });
      });
    }
  };

  // 7. Action: Verify registered distributor by Admin (promotes them to verified status)
  const handleVerifyStore = (storeId: number) => {
    setStoresState(prev => {
      return prev.map(st => {
        if (st.id === storeId) {
          return { ...st, isVerifiedByAdmin: true };
        }
        return st;
      });
    });
  };

  return (
    <div className="min-h-screen bg-[#fafbfc] text-slate-900 font-sans">
      
      {/* Platform Header */}
      <header className="bg-white border-b border-slate-100 py-3.5 sticky top-0 z-10 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-3">
          <div className="flex items-center gap-2.5">
            <div className="bg-emerald-600 text-white rounded-lg p-2 flex items-center justify-center shadow-sm">
              <Layers size={18} />
            </div>
            <div>
              <span className="text-[10px] tracking-wider uppercase font-black text-emerald-600 leading-none">Chaîne d'Approvisionnement</span>
              <h1 className="text-base font-black text-slate-900 leading-tight">Maghreb Supply</h1>
            </div>
          </div>

          {/* Root Section Segment Switch: Interactive Simulator vs Proposal Docs */}
          <div className="flex bg-slate-100 p-0.5 rounded-lg border">
            <button
              onClick={() => setActiveSegment('app')}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                activeSegment === 'app' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Smartphone size={14} /> Simulateur Applicatif
            </button>
            <button
              onClick={() => setActiveSegment('doc')}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                activeSegment === 'doc' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <FileText size={14} /> Rapport d'Architecture & Schémas
            </button>
          </div>
        </div>
      </header>

      {/* Primary Workspace container */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {activeSegment === 'doc' ? (
          /* Technical Architecture Document Viewer */
          <div className="space-y-6">
            <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-150 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-xs">
              <div>
                <strong className="text-emerald-950">📚 Premier Livrable Livré !</strong> Vous trouverez ci-dessous la proposition d'architecture détaillée et les scripts relationnels de tables MySQL.
              </div>
              <span className="text-[10px] bg-emerald-600 text-white font-mono px-2 py-0.5 rounded uppercase font-bold text-center">
                Pre-Alpha Specs Ready
              </span>
            </div>
            <ArchitectureDoc />
          </div>
        ) : (
          /* Interactive Live Multi-Role Simulator Sandbox */
          <div className="space-y-6">
            
            {/* Simulation Controller Console */}
            <div className="bg-slate-900 text-white rounded-xl p-5 border border-slate-800 shadow-sm">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                    <Settings size={13} className="text-emerald-500 shrink-0" /> Banc de Test Interactif
                  </h3>
                  <p className="text-slate-300 text-xs mt-1">
                    Sélectionnez un profil pour explorer l'interface spécifique et tester la mise à jour instantanée du stock B2B marocain :
                  </p>
                </div>

                {/* Framing Toggles */}
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-slate-450 uppercase font-black mr-1 hidden sm:inline">Visualisation :</span>
                  <button
                    onClick={() => setIsMobileFrame(false)}
                    className={`p-1.5 rounded ${!isMobileFrame ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-750'}`}
                    title="Vue Largeur Bureau"
                  >
                    <Laptop size={14} />
                  </button>
                  <button
                    onClick={() => setIsMobileFrame(true)}
                    className={`p-1.5 rounded ${isMobileFrame ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-750'}`}
                    title="Vue Mobile Épicier"
                  >
                    <Smartphone size={14} />
                  </button>
                </div>
              </div>

              {/* Persona Buttons Card */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-4">
                {usersState.map(u => {
                  const isSelected = u.id === activeUserId;
                  const storeMetadata = storesState.find(s => s.ownerId === u.id);
                  
                  return (
                    <button
                      key={u.id}
                      onClick={() => setActiveUserId(u.id)}
                      className={`text-left p-3 rounded-lg border transition-all flex flex-col justify-between ${
                        isSelected 
                          ? 'bg-[#1b253b] border-emerald-500 text-white' 
                          : 'bg-slate-850/50 border-slate-800 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="font-extrabold text-xs">
                          {u.firstName} {u.lastName}
                        </span>
                        
                        <span className={`text-[9px] px-1.5 py-0.2 rounded font-black tracking-wide ${
                          u.role === 'ROLE_ADMIN' ? 'bg-red-950/40 text-red-400' :
                          u.role === 'ROLE_DISTRIBUTOR' ? 'bg-indigo-950/40 text-indigo-400' :
                          'bg-emerald-950/40 text-emerald-400'
                        }`}>
                          {u.role === 'ROLE_ADMIN' && 'ADMIN'}
                          {u.role === 'ROLE_DISTRIBUTOR' && 'GROSSISTE'}
                          {u.role === 'ROLE_HANOUT' && 'HANOUT'}
                        </span>
                      </div>

                      <div className="text-[10px] text-slate-400 truncate mt-2">
                        {u.role === 'ROLE_ADMIN' ? 'Modérateur Maghreb Supply' : storeMetadata?.name}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Layout Box with Dynamic Mobile Framing Device Mode */}
            <div className={`transition-all duration-300 ${isMobileFrame ? 'max-w-md mx-auto border-8 border-slate-800 rounded-3xl shadow-2xl overflow-hidden' : ''}`}>
              <div className={`bg-white transition-all ${isMobileFrame ? 'max-h-[820px] overflow-y-auto' : ''}`}>
                
                {/* Simulated active workspace rendering */}
                <div className={`p-1 ${isMobileFrame ? 'p-3' : ''}`}>
                  
                  {currentUser.role === 'ROLE_HANOUT' && (
                    <HanoutDashboard
                      stores={storesState}
                      products={SEED_PRODUCTS}
                      stocks={stocksState}
                      orders={ordersState}
                      onPlaceOrder={handlePlaceOrder}
                      onCancelOrder={handleCancelOrder}
                      onRaiseDispute={handleRaiseDispute}
                      hanoutUserStore={currentStore || defaultHanoutStore}
                    />
                  )}

                  {currentUser.role === 'ROLE_DISTRIBUTOR' && currentStore && (
                    <DistributorDashboard
                      distributorStore={currentStore}
                      products={SEED_PRODUCTS}
                      stocks={stocksState}
                      orders={ordersState}
                      onUpdateStock={handleUpdateStock}
                      onUpdateOrderStatus={handleUpdateOrderStatus}
                    />
                  )}

                  {currentUser.role === 'ROLE_ADMIN' && (
                    <AdminDashboard
                      stores={storesState}
                      users={usersState}
                      orders={ordersState}
                      disputes={disputesState}
                      onVerifyStore={handleVerifyStore}
                      onResolveDispute={handleResolveDispute}
                    />
                  )}
                </div>
              </div>
            </div>

          </div>
        )}
      </main>

      <footer className="bg-white border-t border-slate-100 py-6 mt-12 text-center text-xs text-slate-400">
        <p>© 2526 - Maghreb Supply S.A. Plateforme d'approvisionnement B2B pour le Royaume du Maroc.</p>
        <p className="mt-1">Rapport d'architecture consolidé pour validation technique d'évolutivité Spring Boot & React.</p>
      </footer>
    </div>
  );
}
