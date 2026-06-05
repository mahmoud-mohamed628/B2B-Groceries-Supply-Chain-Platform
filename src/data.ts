/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { User, Store, Category, Product, Stock, Order } from './types';

// Real-world Moroccan FMCG & typical grocery seed users
export const SEED_USERS: User[] = [
  // Admins
  {
    id: 1,
    username: 'rachid_moderator',
    email: 'rachid.admin@maghrebsupply.ma',
    firstName: 'Rachid',
    lastName: 'El Mansouri',
    phone: '+212 661-897456',
    role: 'ROLE_ADMIN',
  },
  // Hanouts (Grocery shopkeepers)
  {
    id: 2,
    username: 'youssef_maarif',
    email: 'youssef.maarif@gmail.com',
    firstName: 'Youssef',
    lastName: 'El Amrani',
    phone: '+212 654-321098',
    role: 'ROLE_HANOUT',
  },
  {
    id: 3,
    username: 'simohamed_gueliz',
    email: 'simohamed.gueliz@yahoo.fr',
    firstName: 'Mohamed',
    lastName: 'Bouaza',
    phone: '+212 662-114488',
    role: 'ROLE_HANOUT',
  },
  {
    id: 4,
    username: 'amine_agdal',
    email: 'amine.agdal@outlook.com',
    firstName: 'Amine',
    lastName: 'Tazi',
    phone: '+212 661-556677',
    role: 'ROLE_HANOUT',
  },
  // Distributors
  {
    id: 5,
    username: 'fmcg_dist_casa',
    email: 'contact@chabidistribution.ma',
    firstName: 'Fatima Zahra',
    lastName: 'Chabi',
    phone: '+212 522-458900',
    role: 'ROLE_DISTRIBUTOR',
  },
  {
    id: 6,
    username: 'bahja_grossiste_kech',
    email: 'bahja.gros@gmail.com',
    firstName: 'Abdeljalil',
    lastName: 'Bahja',
    phone: '+212 524-332211',
    role: 'ROLE_DISTRIBUTOR',
  },
  {
    id: 7,
    username: 'distri_nord_fmcg',
    email: 'nord.fmcg.validation@distri.ma',
    firstName: 'Karim',
    lastName: 'Alami',
    phone: '+212 522-897766',
    role: 'ROLE_DISTRIBUTOR', // Pending admin validation to unlock selling
  }
];

// Stores metadata (Hanouts and warehouses with precise GPS coordinates)
// Casa Maarif: 33.5898, -7.6321
// Casa Ain Sebaa (Industrial distributor): 33.6191, -7.5330 (~10.2 KM from Maarif)
// Casa Gauthier (Closer distributor): 33.5925, -7.6250 (~1.0 KM from Maarif)
// Marrakech Gueliz: 31.6343, -8.0150
// Marrakech Industrial Zone (Bahja grossiste): 31.6521, -8.0410 (~4.2 KM from Gueliz)
// Rabat Agdal: 34.0089, -6.8491
export const SEED_STORES: Store[] = [
  // Hanouts
  {
    id: 1,
    ownerId: 2,
    name: "Épicerie Al Amal (Chez Youssef)",
    type: 'HANOUT',
    city: 'Casablanca',
    neighborhood: 'Maarif',
    address: '88 Rue de Jaber, Maarif, Casablanca',
    latitude: 33.5898,
    longitude: -7.6321,
    isVerifiedByAdmin: true,
  },
  {
    id: 2,
    ownerId: 3,
    name: "Hanout El Bahja",
    type: 'HANOUT',
    city: 'Marrakech',
    neighborhood: 'Gueliz',
    address: '14 Boulevard Avenue Hassan II, Gueliz, Marrakech',
    latitude: 31.6343,
    longitude: -8.0150,
    isVerifiedByAdmin: true,
  },
  {
    id: 3,
    ownerId: 4,
    name: "Épicerie Moderne Agdal",
    type: 'HANOUT',
    city: 'Rabat',
    neighborhood: 'Agdal',
    address: '22 Avenue de France, Agdal, Rabat',
    latitude: 34.0089,
    longitude: -6.8491,
    isVerifiedByAdmin: true,
  },
  // Distributors
  {
    id: 4,
    ownerId: 5,
    name: "Chabi FMCG Distribution S.A.R.L.",
    type: 'DISTRIBUTOR',
    city: 'Casablanca',
    neighborhood: 'Ain Sebaa',
    address: 'Zone Industrielle Ain Sebaa, Allée des Cactus, Lot 42, Casablanca',
    latitude: 33.6191,
    longitude: -7.5330,
    iceNumber: '001548792000045',
    isVerifiedByAdmin: true,
  },
  {
    id: 5,
    ownerId: 6,
    name: "Bahja Gros & FMCG Marrakech",
    type: 'DISTRIBUTOR',
    city: 'Marrakech',
    neighborhood: 'Zone Industrielle Sidi Ghanem',
    address: 'N° 458 Zone Industrielle Sidi Ghanem, Marrakech',
    latitude: 31.6521,
    longitude: -8.0410,
    iceNumber: '002344889100092',
    isVerifiedByAdmin: true,
  },
  {
    id: 6,
    ownerId: 7,
    name: "Maghreb Proximité Logistique S.A.",
    type: 'DISTRIBUTOR',
    city: 'Casablanca',
    neighborhood: 'Anfa',
    address: 'Boulevard de la Corniche, Villa 12, Casablanca',
    latitude: 33.5985,
    longitude: -7.6580,
    iceNumber: '001678432100034',
    isVerifiedByAdmin: false, // Requires admin authorization
  }
];

export const SEED_CATEGORIES: Category[] = [
  { id: 1, name: 'Produits Laitiers', slug: 'produits-laitiers', description: 'Laits, yaourts, fromages locaux (Kiri, Jbni, etc.) et beurres' },
  { id: 2, name: 'Épicerie Sèche & Féculents', slug: 'epicerie-seche', description: 'Huiles, pâtes Dari, couscous traditionnel, riz et conserves Aïcha' },
  { id: 3, name: 'Eaux et Boissons', slug: 'boissons', description: 'Boisson Sidi Ali, Oulmes, Coca-Cola et jus locaux' },
  { id: 4, name: 'Hygiène & Entretien', slug: 'hygiene-entretien', description: 'Détergents Mio, savons Taous, javel et essuie-tout' }
];

export const SEED_PRODUCTS: Product[] = [
  // Laitiers
  {
    id: 1,
    categoryId: 1,
    name: "Lait Entier Centrale UHT",
    brand: "Centrale Danone",
    sku: "CD-LAIT-UHT-1L",
    unit: "Carton de 12 Bouteilles de 1L",
    description: "Lait entier de qualité supérieure pasteurisé à haute température pour une conservation longue durée.",
    imageUrl: "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=150&auto=format&fit=crop&q=80"
  },
  {
    id: 2,
    categoryId: 1,
    name: "Fromage Portion Kiri Maghreb",
    brand: "Bel / Kiri",
    sku: "KIRI-PORTION-24X",
    unit: "Boîte de 24 portions (colis de 10 box)",
    description: "Fromage frais fondu en portions individuelles, très populaire auprès des enfants.",
    imageUrl: "https://images.unsplash.com/photo-1486887396153-fa4163a59b5d?w=150&auto=format&fit=crop&q=80"
  },
  // Épicerie sèche
  {
    id: 3,
    categoryId: 2,
    name: "Couscous Dari Fin Traditionnel",
    brand: "Dari",
    sku: "DARI-COUSCOUS-FIN-1KG",
    unit: "Balle de 10 Sachets de 1kg",
    description: "Le couscous préféré des familles marocaines, semoule de blé dur de haute qualité.",
    imageUrl: "https://images.unsplash.com/photo-1541832676-9b763b0239ab?w=150&auto=format&fit=crop&q=80"
  },
  {
    id: 4,
    categoryId: 2,
    name: "Huile de Table Lesieur",
    brand: "Lesieur Cristal",
    sku: "LESIEUR-HUILE-5L",
    unit: "Carton de 4 Bidons de 5L",
    description: "Huile végétale raffinée idéale pour toutes les fritures et préparations de cuisine marocaine.",
    imageUrl: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=150&auto=format&fit=crop&q=80"
  },
  {
    id: 5,
    categoryId: 2,
    name: "Double Concentré de Tomate Aïcha",
    brand: "Aïcha",
    sku: "AICHA-TOMATE-CONC-370G",
    unit: "Carton de 24 boîtes de 370g",
    description: "Concentré de tomate marocain réputé pour la préparation de la Harira traditionnelle.",
    imageUrl: "https://images.unsplash.com/photo-1607305387299-a3d9611cd46f?w=150&auto=format&fit=crop&q=80"
  },
  // Boissons
  {
    id: 6,
    categoryId: 3,
    name: "Eau Minérale Naturelle Sidi Ali",
    brand: "Sidi Ali / Oulmes",
    sku: "SIDI-ALI-EAU-1_5L",
    unit: "Pack de 6 bouteilles (colis de 50 packs)",
    description: "Eau de source naturelle pure issue des montagnes du Moyen Atlas marocain.",
    imageUrl: "https://images.unsplash.com/photo-1608885898957-a599fb16ec35?w=150&auto=format&fit=crop&q=80"
  },
  {
    id: 7,
    categoryId: 3,
    name: "Eau Gazeuse Naturelle Oulmès",
    brand: "Oulmes",
    sku: "OULMES-EAU-GAZ-1L",
    unit: "Pack de 12 bouteilles en verre",
    description: "Eau minérale naturellement gazeuse réputée pour faciliter la digestion.",
    imageUrl: "https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=150&auto=format&fit=crop&q=80"
  },
  // Hygiène
  {
    id: 8,
    categoryId: 4,
    name: "Savon Traditionnel Taous Noir",
    brand: "Lesieur Cristal / Taous",
    sku: "TAOUS-SAVON-NOIR-PATE",
    unit: "Seau de 5kg de savon noir traditionnel",
    description: "Savon noir à l'huile d'olive de tradition pour le hammam et le nettoyage multi-surfaces.",
    imageUrl: "https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?w=150&auto=format&fit=crop&q=80"
  },
  {
    id: 9,
    categoryId: 4,
    name: "Liquide Vaisselle Mio Menthe",
    brand: "Mio",
    sku: "MIO-VAISSELLE-MENTHE-1L",
    unit: "Carton de 12 bouteilles de 1L",
    description: "Liquide vaisselle ultra-dégraissant parfumé à la menthe marocaine fraîche.",
    imageUrl: "https://images.unsplash.com/photo-1585830812416-a6c869e4527a?w=150&auto=format&fit=crop&q=80"
  }
];

// Seed stock quantities mapping items to Casablanca & Marrakech Wholesalers
export const SEED_STOCKS: Stock[] = [
  // Casablanca Distributor Chabi (Store id: 4)
  { id: 1, distributorStoreId: 4, productId: 1, quantity: 240, wholesalePrice: 110.00, minAlertQuantity: 20 }, // Centrale Lait 1L (MAD/Carton)
  { id: 2, distributorStoreId: 4, productId: 2, quantity: 180, wholesalePrice: 280.00, minAlertQuantity: 15 }, // Kiri Portions
  { id: 3, distributorStoreId: 4, productId: 3, quantity: 500, wholesalePrice: 135.00, minAlertQuantity: 40 }, // Couscous Dari
  { id: 4, distributorStoreId: 4, productId: 4, quantity: 95,  wholesalePrice: 420.00, minAlertQuantity: 10 }, // Huile Lesieur
  { id: 5, distributorStoreId: 4, productId: 5, quantity: 380, wholesalePrice: 185.00, minAlertQuantity: 25 }, // Tomate Aicha
  { id: 6, distributorStoreId: 4, productId: 6, quantity: 800, wholesalePrice: 23.50,  minAlertQuantity: 50 }, // Sidi Ali Pack
  { id: 7, distributorStoreId: 4, productId: 8, quantity: 60,  wholesalePrice: 95.00,  minAlertQuantity: 10 }, // Savon Taous
  { id: 8, distributorStoreId: 4, productId: 9, quantity: 140, wholesalePrice: 115.00, minAlertQuantity: 15 }, // Mio Vaisselle

  // Marrakech Distributor Bahja (Store id: 5)
  { id: 9,  distributorStoreId: 5, productId: 1, quantity: 85,  wholesalePrice: 114.50, minAlertQuantity: 20 },
  { id: 10, distributorStoreId: 5, productId: 3, quantity: 410, wholesalePrice: 132.00, minAlertQuantity: 30 },
  { id: 11, distributorStoreId: 5, productId: 4, quantity: 120, wholesalePrice: 418.00, minAlertQuantity: 10 },
  { id: 12, distributorStoreId: 5, productId: 5, quantity: 200, wholesalePrice: 182.00, minAlertQuantity: 20 },
  { id: 13, distributorStoreId: 5, productId: 6, quantity: 650, wholesalePrice: 24.00,  minAlertQuantity: 50 },
  { id: 14, distributorStoreId: 5, productId: 7, quantity: 90,  wholesalePrice: 145.00, minAlertQuantity: 12 }  // Oulmes Pack
];

// Seed initial orders history
export const SEED_ORDERS: Order[] = [
  {
    id: 1001,
    hanoutStoreId: 1, // Al Amal Maarif
    distributorStoreId: 4, // Chabi Distri Casa
    totalAmount: 1480.00,
    status: 'DELIVERED',
    paymentStatus: 'PAID_ON_DELIVERY',
    deliveryNotes: "Livrer avant 10h du matin s'il vous plaît, face à la mosquée.",
    createdAt: '2026-05-28T09:30:00Z',
    updatedAt: '2026-05-28T15:45:00Z',
    items: [
      { id: 1, orderId: 1001, productId: 3, quantity: 4, priceAtOrder: 135.00 }, // Balle de couscous Dari (4 * 135 = 540 MAD)
      { id: 2, orderId: 1001, productId: 4, quantity: 2, priceAtOrder: 420.00 }, // Lesieur (2 * 420 = 840 MAD)
      { id: 3, orderId: 1001, productId: 8, quantity: 1, priceAtOrder: 100.00 }  // Taous (1 * 100 = 100 MAD)
    ]
  },
  {
    id: 1002,
    hanoutStoreId: 1,
    distributorStoreId: 4,
    totalAmount: 550.00,
    status: 'APPROVED',
    paymentStatus: 'UNPAID',
    deliveryNotes: 'Commande urgente pour stock de weekend.',
    createdAt: '2026-06-03T11:00:00Z',
    updatedAt: '2026-06-03T14:15:00Z',
    items: [
      { id: 4, orderId: 1002, productId: 1, quantity: 5, priceAtOrder: 110.00 } // Centrale 1L (5 * 110 = 550 MAD)
    ]
  },
  {
    id: 1003,
    hanoutStoreId: 2, // Marrakech Gueliz
    distributorStoreId: 5, // Bahja Gros Marrakech
    totalAmount: 1246.00,
    status: 'IN_TRANSIT',
    paymentStatus: 'CREDIT_30_DAYS',
    deliveryNotes: 'Règlement à échoir fin de mois comme convenu.',
    createdAt: '2026-06-04T08:00:00Z',
    updatedAt: '2026-06-04T10:30:00Z',
    items: [
      { id: 5, orderId: 1003, productId: 3, quantity: 5, priceAtOrder: 132.00 }, // Dari (5 * 132 = 660 MAD)
      { id: 6, orderId: 1003, productId: 4, quantity: 1, priceAtOrder: 418.00 }, // Lesieur (1 * 418 = 418 MAD)
      { id: 7, orderId: 1003, productId: 6, quantity: 7, priceAtOrder: 24.00 }   // Sidi Ali (7 * 24 = 168 MAD)
    ]
  }
];

// Helper formula to compute geographic Haversine distance in KM
export function computeDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius in KM
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const d = R * c;
  return parseFloat(d.toFixed(1)); // return nearest 100m accuracy
}
