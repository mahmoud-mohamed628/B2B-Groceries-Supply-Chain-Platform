/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Store, User, Order, Dispute } from '../types';
import { 
  ShieldAlert, Check, X, Shield, AlertTriangle, UserCheck, 
  TrendingUp, Truck, Users, Activity, HelpCircle
} from 'lucide-react';

interface AdminDashboardProps {
  stores: Store[];
  users: User[];
  orders: Order[];
  disputes: Dispute[];
  onVerifyStore: (storeId: number) => void;
  onResolveDispute: (disputeId: number) => void;
}

export default function AdminDashboard({
  stores,
  users,
  orders,
  disputes,
  onVerifyStore,
  onResolveDispute
}: AdminDashboardProps) {

  // Active workspace panels
  const [activePanel, setActivePanel] = useState<'onboarding' | 'disputes' | 'analytics'>('onboarding');

  // Filter unverified distributors
  const pendingDistributors = useMemo(() => {
    return stores.filter(s => s.type === 'DISTRIBUTOR' && !s.isVerifiedByAdmin);
  }, [stores]);

  // Overall statistics metrics computed dynamically
  const platformStats = useMemo(() => {
    const totalTransactionsVal = orders.reduce((sum, o) => sum + o.totalAmount, 0);
    const completedOrders = orders.filter(o => o.status === 'DELIVERED').length;
    const pendingOrders = orders.filter(o => o.status === 'PENDING').length;
    const activeDisputesCount = disputes.filter(d => d.status === 'OPEN').length;

    return {
      totalTransactionsVal,
      completedOrders,
      pendingOrders,
      activeDisputesCount
    };
  }, [orders, disputes]);

  return (
    <div className="space-y-6">
      {/* Admin system banner */}
      <div className="bg-gradient-to-r from-red-700 to-slate-900 p-6 rounded-xl text-white shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 bg-red-500/20 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider mb-2">
            <span className="w-2 h-2 rounded-full bg-red-400 block animate-pulse"></span>
            Console d'Administration Globale
          </div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Shield className="text-red-300" /> Rachid El Mansouri
          </h2>
          <p className="text-xs text-red-105 mt-1">
            🇲🇦 Supervision Nationale : Chaîne d'Approvisionnement FMCG • Maghreb Supply
          </p>
        </div>

        <div className="bg-white/10 p-3 rounded-lg text-xs space-y-1 w-full md:w-auto border border-white/5">
          <div className="text-slate-300">Grossistes Enregistrés : <strong className="text-white">{stores.filter(s => s.type === 'DISTRIBUTOR').length}</strong></div>
          <div className="text-slate-300">Épiceries Connectées : <strong className="text-white">{stores.filter(s => s.type === 'HANOUT').length}</strong></div>
        </div>
      </div>

      {/* Admin metrics counters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
          <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Flux Financier Total</div>
          <div className="text-xl font-bold text-slate-900 mt-1">{platformStats.totalTransactionsVal.toLocaleString('fr-FR')} MAD</div>
          <p className="text-[10px] text-slate-500 mt-1">Commandes approuvées + livrées</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
          <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Dossiers d'Inscription</div>
          <div className="text-xl font-bold mt-1 text-indigo-650 flex items-center gap-1.5">
            <UserCheck size={18} className="text-indigo-500" /> {pendingDistributors.length} En Attente
          </div>
          <p className="text-[10px] text-slate-500 mt-1">Validation de l'ICE Grossiste</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
          <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Litiges Réclamations</div>
          <div className="text-xl font-bold mt-1 text-orange-650 flex items-center gap-1.5">
            <AlertTriangle size={18} className="text-orange-500 animate-bounce" /> {platformStats.activeDisputesCount} Ouverts
          </div>
          <p className="text-[10px] text-slate-500 mt-1">Problèmes de livraison FMCG</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
          <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Taux de Livraison</div>
          <div className="text-xl font-extrabold text-emerald-600 mt-1">94.8% Success</div>
          <p className="text-[10px] text-slate-500 mt-1">Moyenne hebdomadaire</p>
        </div>
      </div>

      {/* Sub menu */}
      <div className="flex border-b border-slate-250">
        <button
          onClick={() => setActivePanel('onboarding')}
          className={`px-5 py-3 font-semibold text-sm transition-all focus:outline-none flex items-center gap-1.5 border-b-2 ${
            activePanel === 'onboarding' ? 'border-red-600 text-red-600' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <UserCheck size={16} /> Validation des Grossistes ({pendingDistributors.length})
        </button>
        <button
          onClick={() => setActivePanel('disputes')}
          className={`px-5 py-3 font-semibold text-sm transition-all focus:outline-none flex items-center gap-1.5 border-b-2 relative ${
            activePanel === 'disputes' ? 'border-red-600 text-red-600' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <ShieldAlert size={16} /> Médiation des Litiges ({disputes.filter(d => d.status === 'OPEN').length})
        </button>
        <button
          onClick={() => setActivePanel('analytics')}
          className={`px-5 py-3 font-semibold text-sm transition-all focus:outline-none flex items-center gap-1.5 border-b-2 ${
            activePanel === 'analytics' ? 'border-red-600 text-red-600' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Activity size={16} /> Statuts de Livraison Globaux ({orders.length})
        </button>
      </div>

      {/* WORKSPACE ONBOARDING PANEL */}
      {activePanel === 'onboarding' && (
        <div className="space-y-4">
          <h3 className="font-bold text-slate-900 text-base">Nouveaux établissements distributeurs réclamant agrément</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pendingDistributors.map(dist => {
              const u = users.find(user => user.id === dist.ownerId);

              return (
                <div key={dist.id} className="bg-white border rounded-xl p-5 shadow-sm space-y-4 flex flex-col justify-between">
                  <div>
                    <span className="bg-amber-100 text-amber-800 text-[10px] px-2 py-0.5 rounded font-bold uppercase">
                      ⚠️ En attente de vérification
                    </span>
                    <h4 className="font-bold text-sm text-slate-800 mt-2">{dist.name}</h4>
                    
                    <div className="text-xs text-slate-650 space-y-1 bg-slate-50 p-3 rounded-lg mt-3">
                      <div>🏢 Ville / Quartier : <strong>{dist.city} • {dist.neighborhood}</strong></div>
                      <div>📍 Adresse : {dist.address}</div>
                      <div>🔢 Code ICE : <strong className="font-mono text-indigo-700">{dist.iceNumber || 'Non fourni'}</strong></div>
                      {u && <div>📞 Gestionnaire : <strong>{u.firstName} {u.lastName}</strong> ({u.phone})</div>}
                    </div>
                  </div>

                  <div className="border-t pt-3 flex justify-end gap-2.5">
                    <button className="bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold py-1.5 px-3 rounded-lg border">
                      Refuser le dossier
                    </button>
                    <button
                      onClick={() => {
                        onVerifyStore(dist.id);
                        alert(`Le distributeur "${dist.name}" a été officiellement certifié et peut désormais proposer son catalogue FMCG.`);
                      }}
                      className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold py-1.5 px-3 rounded-lg flex items-center gap-1"
                    >
                      <Check size={13} /> Valider & Activer le Compte
                    </button>
                  </div>
                </div>
              );
            })}

            {pendingDistributors.length === 0 && (
              <div className="col-span-1 md:col-span-2 bg-white rounded-xl p-12 text-center border text-slate-400 text-xs">
                Aucun distributeur grossiste en attente de validation administrative.
              </div>
            )}
          </div>
        </div>
      )}

      {/* DISPUTES MEDIATION PANEL */}
      {activePanel === 'disputes' && (
        <div className="space-y-4">
          <h3 className="font-bold text-slate-900 text-base">Réclamations & Arbitrages</h3>

          <div className="space-y-4">
            {disputes.map(disp => {
              const order = orders.find(o => o.id === disp.orderId);
              
              return (
                <div key={disp.id} className="bg-white border border-slate-150 rounded-xl p-5 shadow-sm space-y-4">
                  <div className="flex justify-between items-start gap-3 border-b pb-3">
                    <div>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                        disp.status === 'OPEN' ? 'bg-orange-100 text-orange-900' : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {disp.status === 'OPEN' ? '⚡ Réclamation Active' : '✓ Résolu et Clos'}
                      </span>
                      <h4 className="font-bold text-slate-800 text-sm mt-1.5">Litige Ticket #{disp.id} • Commande #{disp.orderId}</h4>
                    </div>

                    <div className="text-right">
                      {order && <div className="text-xs text-slate-500 font-mono">Valeur litigieuse : <strong>{order.totalAmount.toFixed(2)} MAD</strong></div>}
                      <span className="text-[10px] text-slate-400">Initié le {new Date(disp.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="text-xs text-slate-650 bg-slate-50 p-3.5 rounded-lg border-l-4 border-orange-500 italic">
                    "{disp.description}"
                  </div>

                  <div className="flex justify-between items-center text-xs text-slate-500">
                    <div>
                      Auteur : <strong className="text-slate-700">{order?.hanoutName}</strong> ──► Vendeur : <strong className="text-slate-750">{order?.distributorName}</strong>
                    </div>

                    {disp.status === 'OPEN' && (
                      <button
                        onClick={() => {
                          onResolveDispute(disp.id);
                          alert(`Arbitrage complété pour le ticket #${disp.id}. Commande marquée résolue.`);
                        }}
                        className="bg-red-650 hover:bg-slate-800 text-white text-xs font-bold py-1 px-3 rounded select-none"
                      >
                        Créer accord et Clore le litige
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            {disputes.length === 0 && (
              <div className="bg-white rounded-xl p-12 text-center border text-slate-400 text-xs">
                Aucun litige de livraison déclaré par les Hanouts.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ANALYTICS LOGISTICS LIST */}
      {activePanel === 'analytics' && (
        <div className="bg-white p-5 rounded-xl border border-slate-150 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 text-sm">Contrôle global des flux de livraison du réseau marocain</h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-55 border-b uppercase text-[10px] tracking-wider text-slate-500 font-bold">
                  <th className="p-3">ID Commande</th>
                  <th className="p-3">Épicier Client</th>
                  <th className="p-3">Grossiste Vendeur</th>
                  <th className="p-3">Montant</th>
                  <th className="p-3">Paiement</th>
                  <th className="p-3">Statut Logistique actuel</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map(o => (
                  <tr key={o.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-3 font-semibold text-slate-800">#{o.id}</td>
                    <td className="p-3">{o.hanoutName}</td>
                    <td className="p-3">{o.distributorName}</td>
                    <td className="p-3 font-bold text-slate-950">{o.totalAmount.toFixed(2)} MAD</td>
                    <td className="p-3">
                      <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-mono text-[10px]">
                        {o.paymentStatus}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        o.status === 'DELIVERED' ? 'bg-emerald-50 text-emerald-800' :
                        o.status === 'PENDING' ? 'bg-amber-50 text-amber-800' :
                        o.status === 'IN_TRANSIT' ? 'bg-indigo-50/70 text-indigo-800' :
                        o.status === 'CANCELLED' ? 'bg-red-50 text-red-800' :
                        'bg-orange-50 text-orange-850'
                      }`}>
                        {o.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
