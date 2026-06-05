/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Database, Network, ShieldCheck, RefreshCw, Smartphone, Code, FileText } from 'lucide-react';

export default function ArchitectureDoc() {
  const [activeTab, setActiveTab] = useState<'flow' | 'api' | 'security' | 'database'>('flow');

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
      {/* Doc Header */}
      <div className="p-6 bg-slate-900 text-white">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-emerald-500 text-slate-950 text-xs font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider">
                Livrable Technique 1 & 2
              </span>
              <span className="bg-slate-800 text-slate-300 text-xs px-2.5 py-1 rounded-full">
                v1.0.0
              </span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight">Dossier d'Architecture Logicielle & Schémas</h2>
            <p className="text-slate-400 text-sm mt-1">
              Spécifications d'interopérabilité pour l'implémentation de la Plateforme B2B Maghreb Supply.
            </p>
          </div>
          <div className="flex gap-2">
            <span className="flex items-center gap-1.5 text-xs text-slate-300 bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700">
              <Code size={13} className="text-emerald-400" /> Spring Boot 3 + React 19
            </span>
            <span className="flex items-center gap-1.5 text-xs text-slate-300 bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700">
              <Database size={13} className="text-sky-400" /> MySQL 8.0
            </span>
          </div>
        </div>

        {/* Dynamic Navigation inside Technical Doc */}
        <div className="flex gap-2 mt-6 overflow-x-auto pb-1 border-b border-slate-800">
          <button
            onClick={() => setActiveTab('flow')}
            className={`flex items-center gap-2 px-4 py-2 border-b-2 text-sm font-medium whitespace-nowrap transition-colors ${
              activeTab === 'flow' ? 'border-emerald-500 text-emerald-400' : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Network size={16} /> Flux d'Intégration React & Redux
          </button>
          <button
            onClick={() => setActiveTab('api')}
            className={`flex items-center gap-2 px-4 py-2 border-b-2 text-sm font-medium whitespace-nowrap transition-colors ${
              activeTab === 'api' ? 'border-emerald-500 text-emerald-400' : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <RefreshCw size={16} /> Gestion de Stock & Haversine formula
          </button>
          <button
            onClick={() => setActiveTab('database')}
            className={`flex items-center gap-2 px-4 py-2 border-b-2 text-sm font-medium whitespace-nowrap transition-colors ${
              activeTab === 'database' ? 'border-emerald-500 text-emerald-400' : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Database size={16} /> Schéma MySQL & Entités
          </button>
          <button
            onClick={() => setActiveTab('security')}
            className={`flex items-center gap-2 px-4 py-2 border-b-2 text-sm font-medium whitespace-nowrap transition-colors ${
              activeTab === 'security' ? 'border-emerald-500 text-emerald-400' : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <ShieldCheck size={16} /> RBAC & Sécurisation REST
          </button>
        </div>
      </div>

      {/* Doc Content */}
      <div className="p-6">
        {activeTab === 'flow' && (
          <div className="space-y-6">
            <div className="border-l-4 border-emerald-500 bg-emerald-50/50 p-4 rounded-r-lg">
              <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                Interopérabilité B2B : React/Redux ──► Spring Boot
              </h3>
              <p className="text-slate-600 text-sm mt-1">
                Le frontend pilote l'application via des actions asynchrones (Redux Thunk) vers les points de terminaison REST sécurisés par JWT du backend.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Box 1: Dispatch & Slices */}
              <div className="border border-slate-200 rounded-lg p-5 bg-slate-50/50">
                <div className="text-emerald-600 bg-emerald-100 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm mb-3">1</div>
                <h4 className="font-bold text-slate-900 mb-2">Couche Client (Redux Toolkit)</h4>
                <p className="text-xs text-slate-600 mb-4">
                  Gère l'état global, le profil utilisateur, et le panier d'achat temporaire.
                </p>
                <div className="bg-slate-900 text-amber-400 p-2.5 rounded text-xs font-mono space-y-1">
                  <div>// Action Thunk asynchrone</div>
                  <div className="text-sky-300">export const submitOrder = createAsyncThunk(</div>
                  <div className="pl-4">"orders/submit",</div>
                  <div className="pl-4 text-emerald-400">async (orderData) =&gt; &#123;</div>
                  <div className="pl-8 text-slate-300">const res = await axios.post("/api/orders", orderData);</div>
                  <div className="pl-8 text-slate-300">return res.data;</div>
                  <div className="pl-4 text-emerald-400">&#125;</div>
                  <div className="text-sky-300">);</div>
                </div>
              </div>

              {/* Box 2: Spring Boot Entrypoint */}
              <div className="border border-slate-200 rounded-lg p-5 bg-slate-50/50">
                <div className="text-indigo-600 bg-indigo-100 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm mb-3">2</div>
                <h4 className="font-bold text-slate-900 mb-2">Endpoints Spring Controller</h4>
                <p className="text-xs text-slate-600 mb-4">
                  Reçoit les requêtes HTTP, valide l'authentification et formate la réponse REST.
                </p>
                <div className="bg-slate-900 text-emerald-400 p-2.5 rounded text-xs font-mono space-y-1">
                  <div>@RestController</div>
                  <div>@RequestMapping("/api/orders")</div>
                  <div className="text-teal-300">public class OrderController &#123;</div>
                  <div className="pl-4 text-slate-300">@PostMapping</div>
                  <div className="pl-4 text-indigo-300">public ResponseEntity&lt;Order&gt; create(</div>
                  <div className="pl-8 text-sky-300">@RequestBody OrderDTO dto,</div>
                  <div className="pl-8 text-sky-300">@AuthenticationPrincipal UserPrincipal user</div>
                  <div className="pl-4 text-indigo-300">) &#123; ... &#125;</div>
                  <div className="text-teal-300">&#125;</div>
                </div>
              </div>

              {/* Box 3: JPA Transaction */}
              <div className="border border-slate-200 rounded-lg p-5 bg-slate-50/50">
                <div className="text-sky-600 bg-sky-100 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm mb-3">3</div>
                <h4 className="font-bold text-slate-900 mb-2">Service d'Affaires & JPA</h4>
                <p className="text-xs text-slate-600 mb-4">
                  Exécute les opérations de validation de stock de gros et d'enregistrement en base MySQL.
                </p>
                <div className="bg-slate-900 text-emerald-400 p-2.5 rounded text-xs font-mono space-y-1">
                  <div>@Service</div>
                  <div className="text-amber-300">public class OrderServiceImpl implements OrderService &#123;</div>
                  <div className="pl-4 text-amber-500">@Transactional(isolation = REPEATABLE_READ)</div>
                  <div className="pl-4 text-slate-300">public Order checkout(OrderDTO dto) &#123;</div>
                  <div className="pl-8 text-sky-300">// 1. Vérification stocks</div>
                  <div className="pl-8 text-sky-300">// 2. Décrémentation automatique</div>
                  <div className="pl-8 text-sky-300">// 3. Save order to database</div>
                  <div className="pl-4 text-slate-300">&#125;</div>
                  <div className="text-amber-300">&#125;</div>
                </div>
              </div>
            </div>

            {/* Architecture Schema Checklist */}
            <div className="bg-slate-50 border border-slate-100 rounded-lg p-5">
              <h4 className="font-bold text-slate-900 text-sm mb-3">Checklist d'Interopérabilité REST & Payload</h4>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-600">
                <li className="flex items-start gap-2">
                  <span className="text-emerald-500 font-bold">✔</span>
                  <span><strong>Payload JSON standardisé :</strong> Utilisation d'un modèle d'échange plat type <code>OrderDTO</code> pour éviter les boucles cycliques lors de la sérialisation Hibernate.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-500 font-bold">✔</span>
                  <span><strong>Gestion des CORS :</strong> Configuration de <code>@CrossOrigin(origins = "*")</code> ou filtre global Spring Security pour autoriser les requêtes provenant du port client.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-500 font-bold">✔</span>
                  <span><strong>Format d'Erreur Harmonisé :</strong> Spring <code>@ControllerAdvice</code> interceptant les exceptions métiers (ex: <code>OutOfStockException</code>) et retournant une réponse structurée de type <code>ErrorResponse(status, message, timestamp)</code>.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-500 font-bold">✔</span>
                  <span><strong>Format de Date :</strong> Utilisation de ISO 8601 UTC (<code>String</code> ou millisecondes) pour éviter des dérives horaires entre le serveur Spring Boot et le mobile de l'épicier (Hanout).</span>
                </li>
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'api' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Column: Geographic calculations */}
              <div className="space-y-4">
                <div className="border-l-4 border-emerald-500 bg-emerald-50/50 p-4 rounded-r-lg">
                  <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                    Proximité Géographique : Formule Haversine
                  </h3>
                  <p className="text-slate-600 text-sm mt-1">
                    Pour assurer des délais de livraison très courts (souvent en moins d'une heure), les Hanouts filtrent et classent les distributeurs par distance à l'aide de la formule trigonométrique d'Haversine.
                  </p>
                </div>

                <div className="p-4 bg-slate-900 text-slate-100 rounded-lg text-xs font-mono space-y-3">
                  <div className="text-slate-400">// Requête MySQL native optimisée avec Haversine</div>
                  <div className="text-yellow-400">SELECT</div>
                  <div className="pl-4">s.id, s.name, s.city,</div>
                  <div className="pl-4">
                    (6371 * ACOS(
                      COS(RADIANS(:userLat)) * COS(RADIANS(s.latitude)) * 
                      COS(RADIANS(s.longitude) - RADIANS(:userLng)) + 
                      SIN(RADIANS(:userLat)) * SIN(RADIANS(s.latitude))
                    )) AS distance_km
                  </div>
                  <div className="text-yellow-400">FROM stores s</div>
                  <div className="text-yellow-400">WHERE s.type = 'DISTRIBUTOR' AND s.is_verified_by_admin = TRUE</div>
                  <div className="text-yellow-400">HAVING distance_km &lt; :radiusLimitKM</div>
                  <div className="text-yellow-400">ORDER BY distance_km ASC;</div>
                </div>

                <div className="text-xs text-slate-500">
                  ⚠️ <strong>Note d'optimisation :</strong> Le calcul trigonométrique direct sur chaque ligne de la table peut être lourd sur de grands volumes. En production, on applique au préalable une boîte rectangulaire de délimitation (Bounding Box) sur les index de <code>latitude</code> et <code>longitude</code> pour restreindre le traitement géomatique.
                </div>
              </div>

              {/* Right Column: Stock Management */}
              <div className="space-y-4 font-sans">
                <div className="border-l-4 border-indigo-500 bg-indigo-50/50 p-4 rounded-r-lg">
                  <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                    Validation Atomique des Stocks (Sécurisé)
                  </h3>
                  <p className="text-slate-600 text-sm mt-1">
                    Garantir qu'aucun stock ne devienne négatif en période de forte sollicitation nécessite deux couches de protection critiques dans Spring Boot :
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                    <h4 className="font-bold text-slate-900 text-xs mb-1 flex items-center gap-1.5 uppercase text-indigo-700">
                      <ShieldCheck size={14} /> 1. Isolation de transaction Repeatable Read
                    </h4>
                    <p className="text-xs text-slate-600">
                      Utilisation de l'annotation <code>@Transactional(isolation = Isolation.REPEATABLE_READ)</code> au niveau du service. Cela verrouille les lignes d'inventaire consultées pour garantir des calculs de décrémentation corrects.
                    </p>
                  </div>

                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                    <h4 className="font-bold text-slate-900 text-xs mb-1 flex items-center gap-1.5 uppercase text-indigo-700">
                      <Database size={14} /> 2. Contrainte MySQL Stricte
                    </h4>
                    <p className="text-xs text-slate-600">
                      Ajout d'une clause <code>{"WHERE quantity >= :qtyPlaced"}</code> dans l'instruction de base de données ou d'une clé <code>CHECK (quantity &gt;= 0)</code> pour faire échouer de force la transaction en cas d'insuffisance physique.
                    </p>
                  </div>

                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                    <h4 className="font-bold text-slate-900 text-xs mb-1 flex items-center gap-1.5 uppercase text-indigo-700">
                      <RefreshCw size={14} /> 3. Rollback d'annulation
                    </h4>
                    <p className="text-xs text-slate-600">
                      Lors de l'annulation d'une commande par l'un ou l'autre rôle applicatif, le système incrémente de nouveau de manière atomique la quantité disponible en rayon pour le Grossiste.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'database' && (
          <div className="space-y-4">
            <div className="bg-slate-50 p-3 rounded border border-slate-100 flex items-center gap-3">
              <Database className="text-sky-500" size={20} />
              <div>
                <h4 className="text-xs font-bold text-slate-800">Modèle Évolutif - Indexations & Clés Étrangères</h4>
                <p className="text-[11px] text-slate-500">
                  Les connexions entre les établissements (distributeurs/hanouts), le stock et les commandes sont structurées pour une évolutivité sans faille.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Category card representation */}
              <div className="border border-slate-200 rounded-lg overflow-hidden shrink-0">
                <div className="bg-slate-800 text-white text-xs font-mono p-2 flex justify-between">
                  <span>users</span>
                  <span className="text-slate-400">Entity</span>
                </div>
                <div className="p-3 text-[11px] font-mono space-y-1 bg-slate-50">
                  <div>🔑 id: BIGINT (PK)</div>
                  <div># username: VARCHAR(50) (UQ)</div>
                  <div># email: VARCHAR(100) (UQ)</div>
                  <div>• password_hash: VARCHAR(255)</div>
                  <div>• phone: VARCHAR(20)</div>
                  <div>• created_at: TIMESTAMP</div>
                </div>
              </div>

              {/* stores card */}
              <div className="border border-slate-200 rounded-lg overflow-hidden shrink-0">
                <div className="bg-slate-800 text-white text-xs font-mono p-2 flex justify-between">
                  <span>stores</span>
                  <span className="text-slate-400">Entity</span>
                </div>
                <div className="p-3 text-[11px] font-mono space-y-1 bg-slate-50">
                  <div>🔑 id: BIGINT (PK)</div>
                  <div>🔗 owner_id: BIGINT (FK users.id)</div>
                  <div># type: ENUM('HANOUT', 'DISTRIBUTOR')</div>
                  <div>• latitude: DECIMAL(10, 8)</div>
                  <div>• longitude: DECIMAL(11, 8)</div>
                  <div>• ice_number: VARCHAR(15)</div>
                </div>
              </div>

              {/* products card */}
              <div className="border border-slate-200 rounded-lg overflow-hidden shrink-0">
                <div className="bg-slate-800 text-white text-xs font-mono p-2 flex justify-between">
                  <span>products</span>
                  <span className="text-slate-400">Entity</span>
                </div>
                <div className="p-3 text-[11px] font-mono space-y-1 bg-slate-50">
                  <div>🔑 id: BIGINT (PK)</div>
                  <div>🔗 category_id: INT (FK categories.id)</div>
                  <div>• name: VARCHAR(150)</div>
                  <div>• brand: VARCHAR(100)</div>
                  <div># sku: VARCHAR(50) (UQ)</div>
                  <div>• unit: VARCHAR(30)</div>
                </div>
              </div>

              {/* stocks card */}
              <div className="border border-slate-200 rounded-lg overflow-hidden shrink-0">
                <div className="bg-slate-800 text-white text-xs font-mono p-2 flex justify-between">
                  <span>stocks</span>
                  <span className="text-slate-400">Relation Ledger</span>
                </div>
                <div className="p-3 text-[11px] font-mono space-y-1 bg-slate-50">
                  <div>🔑 id: BIGINT (PK)</div>
                  <div>🔗 distributor_store_id: BIGINT (FK)</div>
                  <div>🔗 product_id: BIGINT (FK)</div>
                  <div>• quantity: INT</div>
                  <div>• wholesale_price: DECIMAL(10,2)</div>
                  <div>• min_alert_quantity: INT</div>
                </div>
              </div>

              {/* orders card */}
              <div className="border border-slate-200 rounded-lg overflow-hidden shrink-0">
                <div className="bg-slate-800 text-white text-xs font-mono p-2 flex justify-between">
                  <span>orders</span>
                  <span className="text-slate-400">Transaction</span>
                </div>
                <div className="p-3 text-[11px] font-mono space-y-1 bg-slate-50">
                  <div>🔑 id: BIGINT (PK)</div>
                  <div>🔗 hanout_store_id: BIGINT (FK)</div>
                  <div>🔗 distributor_store_id: BIGINT (FK)</div>
                  <div>• total_amount: DECIMAL(10,2)</div>
                  <div># status: ENUM('PENDING', 'APPROVED'...)</div>
                  <div># payment_status: ENUM(...)</div>
                </div>
              </div>

              {/* order_items card */}
              <div className="border border-slate-200 rounded-lg overflow-hidden shrink-0">
                <div className="bg-slate-800 text-white text-xs font-mono p-2 flex justify-between">
                  <span>order_items</span>
                  <span className="text-slate-400">Lines Detail</span>
                </div>
                <div className="p-3 text-[11px] font-mono space-y-1 bg-slate-50">
                  <div>🔑 id: BIGINT (PK)</div>
                  <div>🔗 order_id: BIGINT (FK orders.id)</div>
                  <div>🔗 product_id: BIGINT (FK products.id)</div>
                  <div>• quantity: INT</div>
                  <div>• price_at_order: DECIMAL(10,2)</div>
                </div>
              </div>
            </div>

            <div className="mt-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
              <h4 className="text-xs font-bold text-slate-850 mb-2">Clés d'Indexation pour Requêtes de Production Extrêmement Rapides</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Le script de base de données <code>schema.sql</code> inclus implémente des index critiques :
                <br />
                • Index combiné sur <strong>(latitude, longitude)</strong> pour accélérer la recherche géographique spatiale des Hanouts.
                <br />
                • Index strict sur <strong>sku / barcode</strong> pour les modules de lecture de codes à barres en magasin.
                <br />
                • Index unique de contrainte sur <strong>(distributor_store_id, product_id)</strong> pour éviter qu'un distributeur insère deux lignes de stock distinctes pour le même produit, protégeant ainsi l'intégrité de l'inventaire.
              </p>
            </div>
          </div>
        )}

        {activeTab === 'security' && (
          <div className="space-y-6">
            <div className="border-l-4 border-amber-500 bg-amber-50/50 p-4 rounded-r-lg">
              <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                RBAC (Role-Based Access Control) & Protection Spring Security
              </h3>
              <p className="text-slate-600 text-sm mt-1">
                La sécurité repose sur l'intégration de filtres JWT stateless (sans session) à l'entrée de la passerelle API Spring. Chaque utilisateur possède des rôles restreignant ses appels.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Hanout Access */}
              <div className="border border-slate-200 rounded-lg p-5">
                <h4 className="font-bold text-slate-900 text-sm mb-3 text-emerald-700 flex items-center gap-1">
                  🛡️ Rôle Hanout
                </h4>
                <ul className="space-y-2 text-xs text-slate-600">
                  <li className="flex gap-2"><span>✔</span><span>Lecture des catalogues validés</span></li>
                  <li className="flex gap-2"><span>✔</span><span>Passage de commandes (Checkout)</span></li>
                  <li className="flex gap-2"><span>✔</span><span>Suivi de l'état de son propre Hanout</span></li>
                  <li className="text-red-500 font-semibold flex gap-2"><span>✖</span><span>Interdit de modifier d'autres hanouts</span></li>
                  <li className="text-red-500 font-semibold flex gap-2"><span>✖</span><span>Interdit de modifier des prix grossistes</span></li>
                </ul>
                <div className="mt-4 bg-slate-900 text-emerald-400 p-2.5 rounded text-xs font-mono">
                  hasAuthority('ROLE_HANOUT')
                </div>
              </div>

              {/* Distributor Access */}
              <div className="border border-slate-200 rounded-lg p-5">
                <h4 className="font-bold text-slate-900 text-sm mb-3 text-indigo-700 flex items-center gap-1">
                  🛡️ Rôle Distributeur
                </h4>
                <ul className="space-y-2 text-xs text-slate-600">
                  <li className="flex gap-2"><span>✔</span><span>Modification de ses prix et stocks de gros</span></li>
                  <li className="flex gap-2"><span>✔</span><span>Acceptation, transit et validation de commandes reçues</span></li>
                  <li className="flex gap-2"><span>✔</span><span>Gestion du profil grossiste et ICE</span></li>
                  <li className="text-red-500 font-semibold flex gap-2"><span>✖</span><span>Interdit de commander chez un autre distributeur</span></li>
                  <li className="text-red-500 font-semibold flex gap-2"><span>✖</span><span>Doit être validé par un administrateur</span></li>
                </ul>
                <div className="mt-4 bg-slate-900 text-emerald-400 p-2.5 rounded text-xs font-mono">
                  hasAuthority('ROLE_DISTRIBUTOR')
                </div>
              </div>

              {/* Admin Access */}
              <div className="border border-slate-200 rounded-lg p-5">
                <h4 className="font-bold text-slate-900 text-sm mb-3 text-red-700 flex items-center gap-1">
                  🛡️ Rôle Administrateur
                </h4>
                <ul className="space-y-2 text-xs text-slate-600">
                  <li className="flex gap-2"><span>✔</span><span>Validation administrative des comptes de grossistes (ICE)</span></li>
                  <li className="flex gap-2"><span>✔</span><span>Clôture et décision sur les litiges de livraison</span></li>
                  <li className="flex gap-2"><span>✔</span><span>Statistiques globales des flux monétaires de la plateforme</span></li>
                  <li className="flex gap-2"><span>✔</span><span>Accès complet super-utilisateur</span></li>
                </ul>
                <div className="mt-4 bg-slate-900 text-emerald-400 p-2.5 rounded text-xs font-mono">
                  hasRole('ROLE_ADMIN')
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
