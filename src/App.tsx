import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  AlertTriangle,
  Database,
  Globe,
  LogIn,
  LogOut,
  MessageCircle,
  Scale,
  Search,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from './firebase';
import {
  ADMIN_EMAIL,
  HERO_IMAGE_PATH,
  MARKET_WHATSAPP,
  type AppView,
  type CartEntry,
  type Complaint,
  type Farmer,
  type Fruit,
  type Language,
  type MarketRate,
  type Order,
} from './types';
import {
  buildWhatsAppUrl,
  daysUntil,
  SEED_FARMERS,
  SEED_FRUITS,
  SEED_RATES,
} from './data/seedData';
import { CATEGORIES, NAV_PRIMARY, t, WORKSPACE_TABS } from './utils/i18n';
import { FruitDetailModal } from './components/FruitDetailModal';
import { CartDrawer } from './components/CartDrawer';
import {
  AlertsView,
  CompareView,
  MarketRatesView,
  PriceHistoryView,
} from './components/MarketViews';
import {
  BackupRestoreView,
  FarmersView,
  InvoicesView,
  ReportsView,
  SitemapView,
  SupportView,
  TrustGuardView,
} from './components/OperationsViews';

function safeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export default function App() {
  const [lang, setLang] = useState<Language>('ps');
  const [view, setView] = useState<AppView>('market');
  const [category, setCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [featuredOnly, setFeaturedOnly] = useState(false);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState('');

  const [fruits, setFruits] = useState<Fruit[]>(SEED_FRUITS);
  const [farmers, setFarmers] = useState<Farmer[]>(SEED_FARMERS);
  const [rates, setRates] = useState<MarketRate[]>(SEED_RATES);
  const [orders, setOrders] = useState<Order[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [catalogSource, setCatalogSource] = useState<'local' | 'firestore'>('local');
  const [seeding, setSeeding] = useState(false);
  const [toast, setToast] = useState('');

  const [cart, setCart] = useState<CartEntry[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedFruit, setSelectedFruit] = useState<Fruit | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([
    'fruit_kalakulu_apples',
    'fruit_sundarkhani_grapes',
  ]);
  const [supportPreset, setSupportPreset] = useState<{
    type: Complaint['type'];
    targetId: string;
  }>({ type: 'contact', targetId: '' });

  const isAdmin = Boolean(
    user?.email && user.emailVerified && user.email === ADMIN_EMAIL
  );

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(''), 3200);
  }

  // Sync HTML direction & language
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ps' ? 'rtl' : 'ltr';
  }, [lang]);

  // Auth listener & profile hydration
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setOrders([]);
        setComplaints([]);
        return;
      }
      if (!nextUser.emailVerified) return;

      try {
        const userRef = doc(db, 'users', nextUser.uid);
        const snap = await getDoc(userRef);
        if (!snap.exists()) {
          await setDoc(userRef, {
            uid: nextUser.uid,
            displayName: (nextUser.displayName || 'Market User').slice(0, 120),
            email: (nextUser.email || '').slice(0, 180),
            photoURL: (nextUser.photoURL || '').slice(0, 500),
            phone: '',
            role: nextUser.email === ADMIN_EMAIL ? 'admin' : 'buyer',
            verified: nextUser.email === ADMIN_EMAIL,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        console.warn('User profile sync skipped:', err);
      }
    });
    return unsubscribe;
  }, []);

  // Load public catalog once from Firestore (fall back seamlessly to local seed if empty)
  useEffect(() => {
    let active = true;
    async function loadPublicCatalog() {
      try {
        const [fruitSnap, farmerSnap, rateSnap] = await Promise.all([
          getDocs(query(collection(db, 'fruits'), limit(50))),
          getDocs(query(collection(db, 'farmers'), limit(50))),
          getDocs(query(collection(db, 'marketRates'), limit(50))),
        ]);
        if (!active) return;
        if (!fruitSnap.empty) {
          setFruits(fruitSnap.docs.map((d) => d.data() as Fruit));
          setCatalogSource('firestore');
        }
        if (!farmerSnap.empty) {
          setFarmers(farmerSnap.docs.map((d) => d.data() as Farmer));
        }
        if (!rateSnap.empty) {
          setRates(rateSnap.docs.map((d) => d.data() as MarketRate));
        }
      } catch (err) {
        console.warn('Catalog read fallback to bundled seed data:', err);
      }
    }
    void loadPublicCatalog();
    return () => {
      active = false;
    };
  }, []);

  // Load private orders & complaints when authenticated
  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;
    const uid = user.uid;
    async function loadPrivateData() {
      try {
        const ordersQuery = isAdmin
          ? query(collection(db, 'orders'), limit(50))
          : query(collection(db, 'orders'), where('buyerUid', '==', uid), limit(50));
        const complaintsQuery = isAdmin
          ? query(collection(db, 'complaints'), limit(50))
          : query(collection(db, 'complaints'), where('reporterUid', '==', uid), limit(50));

        const [orderSnap, complaintSnap] = await Promise.all([
          getDocs(ordersQuery),
          getDocs(complaintsQuery),
        ]);
        if (!active) return;
        setOrders(orderSnap.docs.map((d) => d.data() as Order));
        setComplaints(complaintSnap.docs.map((d) => d.data() as Complaint));
      } catch (err) {
        console.warn('Private collections fetch skipped:', err);
      }
    }
    void loadPrivateData();
    return () => {
      active = false;
    };
  }, [authReady, user, isAdmin]);

  async function handleSignIn() {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
      showToast(t(lang, 'په بریالیتوب سره ننوتئ!', 'Signed in with Google!'));
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed.');
    }
  }

  async function handleSignOut() {
    await signOut(auth);
    showToast(t(lang, 'له حسابه ووتئ.', 'Signed out.'));
  }

  async function seedCatalogToFirestore() {
    if (!user || !isAdmin) return;
    setSeeding(true);
    try {
      const batch = writeBatch(db);
      for (const fm of SEED_FARMERS) {
        batch.set(doc(db, 'farmers', fm.id), {
          ...fm,
          ownerId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const fr of SEED_FRUITS) {
        batch.set(doc(db, 'fruits', fr.id), {
          ...fr,
          ownerId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const rt of SEED_RATES) {
        batch.set(doc(db, 'marketRates', rt.id), {
          ...rt,
          ownerId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      batch.set(doc(db, 'meta', 'seedStatus'), {
        seededBy: user.uid,
        seededAt: serverTimestamp(),
      });
      await batch.commit();
      setCatalogSource('firestore');
      showToast(
        t(
          lang,
          'ټولې میوې، بزګران او ورځني نرخونه په Firestore کې ثبت شول!',
          'Catalog, farmers, and daily rates synced to Firestore!'
        )
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'fruits/farmers/marketRates');
    } finally {
      setSeeding(false);
    }
  }

  async function handlePlaceOrder(payload: {
    buyerName: string;
    buyerPhone: string;
    buyerAddress: string;
    paymentMethod: Order['paymentMethod'];
  }): Promise<Order | null> {
    if (!user) return null;
    const id = safeId('ord');
    const invoiceNumber = `PFM-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`;
    const items = cart.map((entry) => ({
      fruitId: entry.fruit.id,
      name: entry.fruit.name,
      nameEn: entry.fruit.nameEn,
      qtyKg: entry.qtyKg,
      pricePerKg: entry.fruit.pricePerKg,
      lineTotal: entry.qtyKg * entry.fruit.pricePerKg,
    }));
    const subtotal = items.reduce((s, i) => s + i.lineTotal, 0);
    const deliveryFee = subtotal >= 3000 ? 0 : 250;
    const total = subtotal + deliveryFee;
    const qrPayload = `PFM-INV|${invoiceNumber}|TOTAL:${total}|BUYER:${payload.buyerName.slice(0, 30)}|PHONE:${payload.buyerPhone}|VERIFIED:TRUE`;

    const orderDoc: Order = {
      id,
      invoiceNumber,
      buyerUid: user.uid,
      buyerName: payload.buyerName.slice(0, 120),
      buyerPhone: payload.buyerPhone.slice(0, 32),
      buyerAddress: payload.buyerAddress.slice(0, 300),
      items,
      subtotal,
      deliveryFee,
      total,
      paymentMethod: payload.paymentMethod,
      status: 'pending',
      qrPayload,
      whatsappSent: false,
    };

    try {
      await setDoc(doc(db, 'orders', id), {
        ...orderDoc,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setOrders((prev) => [orderDoc, ...prev]);
      setCart([]);
      showToast(t(lang, `فرمایش ${invoiceNumber} ثبت شو!`, `Order ${invoiceNumber} created!`));
      return orderDoc;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `orders/${id}`);
    }
  }

  async function handleUpdateRate(
    rate: MarketRate,
    modalPrice: number,
    minPrice: number,
    maxPrice: number
  ) {
    if (!isAdmin || !user) return;
    const nextDate = new Date().toISOString().slice(0, 10);
    const updated: MarketRate = {
      ...rate,
      prevPrice: rate.modalPrice,
      modalPrice,
      minPrice,
      maxPrice: Math.max(maxPrice, minPrice),
      date: nextDate,
    };
    try {
      await setDoc(
        doc(db, 'marketRates', rate.id),
        { ...updated, ownerId: user.uid, createdAt: serverTimestamp(), updatedAt: serverTimestamp() },
        { merge: true }
      );
      setRates((prev) => prev.map((r) => (r.id === rate.id ? updated : r)));
      showToast(t(lang, 'ورځنی نرخ تازه شو.', 'Market rate updated.'));
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `marketRates/${rate.id}`);
    }
  }

  async function handleAppendPricePoint(fruit: Fruit, price: number, wholesale: number) {
    if (!isAdmin || !user) return;
    const today = new Date().toISOString().slice(0, 10);
    const nextHistory = [...fruit.priceHistory.slice(-23), { date: today, price, wholesale }];
    try {
      await updateDoc(doc(db, 'fruits', fruit.id), {
        pricePerKg: price,
        wholesalePrice: wholesale,
        priceHistory: nextHistory,
        updatedAt: serverTimestamp(),
      });
      setFruits((prev) =>
        prev.map((f) =>
          f.id === fruit.id
            ? { ...f, pricePerKg: price, wholesalePrice: wholesale, priceHistory: nextHistory }
            : f
        )
      );
      showToast(t(lang, 'د نرخ تاریخچه تازه شوه.', 'Price point recorded.'));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `fruits/${fruit.id}`);
    }
  }

  async function handleToggleFarmerVerified(farmer: Farmer) {
    if (!isAdmin) return;
    const nextVerified = !farmer.verified;
    try {
      await updateDoc(doc(db, 'farmers', farmer.id), {
        verified: nextVerified,
        updatedAt: serverTimestamp(),
      });
      setFarmers((prev) =>
        prev.map((f) => (f.id === farmer.id ? { ...f, verified: nextVerified } : f))
      );
      showToast(t(lang, 'د بزګر تصدیق حالت بدل شو.', 'Farmer verification updated.'));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `farmers/${farmer.id}`);
    }
  }

  async function handleToggleFruitFeatured(fruit: Fruit) {
    if (!isAdmin) return;
    const nextFeatured = !fruit.featured;
    try {
      await updateDoc(doc(db, 'fruits', fruit.id), {
        featured: nextFeatured,
        updatedAt: serverTimestamp(),
      });
      setFruits((prev) =>
        prev.map((f) => (f.id === fruit.id ? { ...f, featured: nextFeatured } : f))
      );
      showToast(t(lang, 'د محصول اعلان حالت بدل شو.', 'Featured status updated.'));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `fruits/${fruit.id}`);
    }
  }

  async function handleSubmitComplaint(payload: {
    type: Complaint['type'];
    targetId: string;
    reporterPhone: string;
    subject: string;
    message: string;
  }) {
    if (!user) return;
    const id = safeId('tkt');
    const ticketNumber = `TKT-${Math.floor(10000 + Math.random() * 90000)}`;
    const ticket: Complaint = {
      id,
      ticketNumber,
      reporterUid: user.uid,
      reporterName: (user.displayName || 'User').slice(0, 120),
      reporterPhone: payload.reporterPhone.slice(0, 32),
      type: payload.type,
      targetId: payload.targetId.slice(0, 128),
      subject: payload.subject.slice(0, 160),
      message: payload.message.slice(0, 1500),
      status: 'open',
      adminNote: '',
    };
    try {
      await setDoc(doc(db, 'complaints', id), {
        ...ticket,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setComplaints((prev) => [ticket, ...prev]);
      showToast(t(lang, `ټیکټ ${ticketNumber} ثبت شو.`, `Ticket ${ticketNumber} submitted.`));
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `complaints/${id}`);
    }
  }

  async function handleResolveComplaint(ticket: Complaint, status: Complaint['status']) {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, 'complaints', ticket.id), {
        status,
        updatedAt: serverTimestamp(),
      });
      setComplaints((prev) =>
        prev.map((c) => (c.id === ticket.id ? { ...c, status } : c))
      );
      showToast(t(lang, 'د شکایت حالت تازه شو.', 'Ticket status updated.'));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `complaints/${ticket.id}`);
    }
  }

  async function handleRestoreBackup(data: {
    fruits?: Fruit[];
    farmers?: Farmer[];
    marketRates?: MarketRate[];
  }) {
    if (!user || !isAdmin) return;
    const batch = writeBatch(db);
    if (data.farmers) {
      for (const fm of data.farmers.slice(0, 50)) {
        batch.set(doc(db, 'farmers', fm.id), {
          ...fm,
          ownerId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      setFarmers(data.farmers);
    }
    if (data.fruits) {
      for (const fr of data.fruits.slice(0, 50)) {
        batch.set(doc(db, 'fruits', fr.id), {
          ...fr,
          ownerId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      setFruits(data.fruits);
    }
    if (data.marketRates) {
      for (const rt of data.marketRates.slice(0, 50)) {
        batch.set(doc(db, 'marketRates', rt.id), {
          ...rt,
          ownerId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      setRates(data.marketRates);
    }
    await batch.commit();
    setCatalogSource('firestore');
  }

  function addToCart(fruit: Fruit, qtyKg = 1) {
    setCart((prev) => {
      const existing = prev.find((e) => e.fruit.id === fruit.id);
      if (existing) {
        return prev.map((e) =>
          e.fruit.id === fruit.id ? { ...e, qtyKg: e.qtyKg + qtyKg } : e
        );
      }
      return [...prev, { fruit, qtyKg }];
    });
    showToast(
      t(
        lang,
        `${fruit.name} کارټ ته اضافه شو.`,
        `${fruit.nameEn} added to basket.`
      )
    );
  }

  function toggleCompare(fruitId: string) {
    setCompareIds((prev) => {
      if (prev.includes(fruitId)) return prev.filter((id) => id !== fruitId);
      if (prev.length >= 3) return [...prev.slice(1), fruitId];
      return [...prev, fruitId];
    });
  }

  const cartCount = cart.reduce((sum, e) => sum + e.qtyKg, 0);
  const activeAlertsCount = fruits.filter(
    (f) => daysUntil(f.expiryDate) <= 7 || f.stockKg <= f.lowStockThreshold
  ).length;

  const filteredFruits = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return fruits.filter((f) => {
      if (featuredOnly && !f.featured) return false;
      if (category !== 'all' && f.category !== category) return false;
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        f.nameEn.toLowerCase().includes(q) ||
        f.village.toLowerCase().includes(q) ||
        f.variety.toLowerCase().includes(q) ||
        f.farmerName.toLowerCase().includes(q)
      );
    });
  }, [fruits, category, searchQuery, featuredOnly]);

  const selectedFarmerWhatsApp =
    farmers.find((fm) => fm.id === selectedFruit?.farmerId)?.whatsapp || MARKET_WHATSAPP;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F4] text-[#181C18]">
      {/* Strictly 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#F8F7F4]/95 backdrop-blur-sm border-b border-[#E5E2DC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            onClick={() => setView('market')}
            className="text-lg font-display font-bold tracking-tight text-[#165A3E] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t(lang, 'پشین میوې بازار', 'Pishin Fruit Market')}
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#5C645C]">
            {NAV_PRIMARY.map((item) => (
              <button
                key={item.id}
                onClick={() => setView(item.id as AppView)}
                className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#165A3E] cursor-pointer ${
                  view === item.id
                    ? 'text-[#165A3E] underline underline-offset-8 decoration-2'
                    : ''
                }`}
              >
                {lang === 'ps' ? item.ps : item.en}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              onClick={() => setCartOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#165A3E] text-white text-xs font-semibold rounded-lg hover:bg-[#124831] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="tabular-nums">
                {t(lang, 'سبد', 'Basket')} {cartCount > 0 ? `(${cartCount})` : ''}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
        {/* Hero Split Section on Market Home */}
        {view === 'market' && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5 bg-white border border-[#E5E2DC] rounded-xl p-6 sm:p-8 flex flex-col justify-between gap-6"
            >
              <div className="space-y-4">
                <div className="text-xs font-medium text-[#5C645C]">
                  {t(lang, 'پشین، بلوچستان · تازه له باغ څخه', 'Pishin, Balochistan · Direct Orchard Harvest')}
                </div>
                <h1 className="font-display font-bold text-[#181C18] text-[clamp(2rem,3.4vw,3rem)] leading-[1.12]">
                  {t(
                    lang,
                    'د پشین تازه او خوږې میوې مستقیم ستاسو تر کوره',
                    'Fresh highland fruit straight from Pishin orchards'
                  )}
                </h1>
                <p className="text-sm sm:text-base text-[#4A524A] leading-relaxed">
                  {t(
                    lang,
                    'کالاکلو مڼې، سندرخاني انګور، سره انار، خوباني او وچې میوې د ورځني منډيي نرخونو، QR انوائس او WhatsApp خبرتیاوو سره.',
                    'Shop Kalakulu apples, Sundarkhani grapes, ruby pomegranates, apricots, and dry fruits with daily mandi rates, QR invoices, and WhatsApp alerts.'
                  )}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => {
                    const el = document.getElementById('fruit-catalog');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-5 py-2.5 bg-[#165A3E] text-white text-sm font-semibold rounded-lg hover:bg-[#124831] transition-colors cursor-pointer"
                >
                  {t(lang, 'میوې وګورئ', 'Browse Harvest')}
                </button>
                <a
                  href={buildWhatsAppUrl(
                    MARKET_WHATSAPP,
                    'Salam Pishin Fruit Market Online! Please share today’s fresh fruit prices.'
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#D8D4CC] text-[#181C18] text-sm font-medium rounded-lg hover:bg-[#F3F1EC] transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#165A3E]" />
                  {t(lang, 'WhatsApp خبرتیا', 'WhatsApp Order')}
                </a>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7 relative min-h-[280px] sm:min-h-[360px] rounded-xl overflow-hidden bg-[#1D2B24] border border-[#E5E2DC]"
            >
              <img
                src={HERO_IMAGE_PATH}
                alt="Pishin Fruit Market Online, Pishin, Balochistan"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center lg:h-full"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent pointer-events-none" />
              <div className="absolute bottom-5 start-5 end-5 flex flex-wrap items-end justify-between gap-3 text-white">
                <div>
                  <div className="text-xs text-white/85">
                    {t(lang, 'د پشین اصلي بازار', 'Pishin Main Mandi')}
                  </div>
                  <div className="text-lg font-display font-bold">
                    {t(lang, 'تازه میوې هر سهار راځي', 'Fresh crates arrive daily at sunrise')}
                  </div>
                </div>
                <button
                  onClick={() => setView('rates')}
                  className="px-3.5 py-2 bg-white/95 text-[#181C18] text-xs font-semibold rounded-lg hover:bg-white cursor-pointer"
                >
                  {t(lang, 'ننني نرخونه', 'Today’s Rates')}
                </button>
              </div>
            </motion.div>
          </section>
        )}

        {/* Full-Width Utility & KPI Toolbar (Below Hero) */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#E5E2DC] rounded-xl px-4 py-3">
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#5C645C] font-mono tabular-nums">
              <span>
                <strong className="text-[#181C18]">{fruits.length}</strong> {t(lang, 'میوې', 'Fruits')}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <strong className="text-[#165A3E]">{farmers.filter((f) => f.verified).length}</strong>{' '}
                {t(lang, 'تصدیق شوي بزګران', 'Verified Farmers')}
              </span>
              <span aria-hidden="true">·</span>
              <button
                onClick={() => setView('alerts')}
                className="inline-flex items-center gap-1 text-[#A62C38] font-medium hover:underline cursor-pointer"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                {activeAlertsCount} {t(lang, 'سټاک/ختمېدو خبرتیاوې', 'Alerts')}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {isAdmin && catalogSource === 'local' && (
                <button
                  onClick={() => void seedCatalogToFirestore()}
                  disabled={seeding}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#EDF5F1] text-[#165A3E] border border-[#C6DFD2] rounded-lg hover:bg-[#DFECE5] cursor-pointer"
                >
                  <Database className="w-3.5 h-3.5" />
                  {seeding
                    ? t(lang, 'ثبتېږي...', 'Syncing...')
                    : t(lang, 'Firestore ته ډاټا واستوئ', 'Sync Seed to Firestore')}
                </button>
              )}

              <button
                onClick={() => setLang((l) => (l === 'ps' ? 'en' : 'ps'))}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#D8D4CC] rounded-lg hover:bg-[#F3F1EC] cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5 text-[#165A3E]" />
                <span>{lang === 'ps' ? 'English' : 'پښتو'}</span>
              </button>

              {user ? (
                <div className="inline-flex items-center gap-2">
                  <span className="text-xs font-medium text-[#181C18] max-w-[140px] truncate">
                    {user.displayName || user.email}
                  </span>
                  <button
                    onClick={() => void handleSignOut()}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs border border-[#D8D4CC] rounded-lg hover:bg-[#F3F1EC] cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    {t(lang, 'وتل', 'Sign out')}
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => void handleSignIn()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#181C18] text-white rounded-lg hover:bg-black cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  {t(lang, 'Google ننوتل', 'Sign in')}
                </button>
              )}
            </div>
          </div>

          {authError && (
            <div className="p-3 rounded-lg bg-[#FDF2F2] text-[#A62C38] text-xs border border-[#F3D0D4]">
              {authError}
            </div>
          )}

          {/* Secondary Single-Row Scrollable Workspace Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-1 border-b border-[#E5E2DC]">
            {WORKSPACE_TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setView(tab.id as AppView)}
                className={`px-3 py-2 text-xs font-medium whitespace-nowrap shrink-0 rounded-t-lg transition-colors cursor-pointer border-b-2 ${
                  view === tab.id
                    ? 'border-[#165A3E] text-[#165A3E] bg-white'
                    : 'border-transparent text-[#5C645C] hover:text-[#181C18] hover:bg-[#EFECE6]'
                }`}
              >
                {lang === 'ps' ? tab.ps : tab.en}
              </button>
            ))}
          </div>
        </section>

        {/* Active View Routing */}
        {view === 'market' && (
          <section id="fruit-catalog" className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar p-1 bg-[#EAE6DE] rounded-lg">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setCategory(cat.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      category === cat.id
                        ? 'bg-white text-[#181C18] shadow-sm'
                        : 'text-[#5C645C] hover:text-[#181C18]'
                    }`}
                  >
                    {lang === 'ps' ? cat.ps : cat.en}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <div className="relative flex-1 sm:w-64">
                  <Search className="w-4 h-4 text-[#5C645C] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t(lang, 'میوه یا کلی ولټوئ...', 'Search fruit or village...')}
                    className="w-full ps-9 pe-3 py-2 text-xs bg-white border border-[#D8D4CC] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#165A3E]"
                  />
                </div>
                <button
                  onClick={() => setFeaturedOnly((f) => !f)}
                  className={`px-3 py-2 text-xs font-medium rounded-lg border whitespace-nowrap shrink-0 cursor-pointer ${
                    featuredOnly
                      ? 'bg-[#165A3E] text-white border-[#165A3E]'
                      : 'bg-white text-[#384038] border-[#D8D4CC] hover:bg-[#F3F1EC]'
                  }`}
                >
                  {t(lang, 'اعلان شوي', 'Featured')}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredFruits.map((fruit, idx) => {
                const days = daysUntil(fruit.expiryDate);
                const lowStock = fruit.stockKg <= fruit.lowStockThreshold;
                const isCompared = compareIds.includes(fruit.id);

                return (
                  <motion.article
                    key={fruit.id}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.35,
                      delay: idx * 0.05,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="group bg-white border border-[#E5E2DC] rounded-xl overflow-hidden flex flex-col justify-between hover:-translate-y-1 hover:shadow-lg transition-all duration-200"
                  >
                    <button
                      onClick={() => setSelectedFruit(fruit)}
                      className="text-start flex flex-col cursor-pointer"
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden bg-[#EAE6DE] relative">
                        <img
                          src={fruit.imageUrl}
                          alt={lang === 'ps' ? fruit.name : fruit.nameEn}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                        />
                      </div>

                      <div className="p-5 space-y-2.5 flex-1">
                        <div className="flex items-center justify-between gap-2 text-xs text-[#5C645C]">
                          <span className="truncate">
                            {fruit.village} · {t(lang, `درجه ${fruit.grade}`, `Grade ${fruit.grade}`)}
                          </span>
                          {fruit.verified && (
                            <span className="inline-flex items-center gap-1 text-[#165A3E] font-medium shrink-0">
                              <ShieldCheck className="w-3.5 h-3.5" />
                              {t(lang, 'تصدیق', 'Verified')}
                            </span>
                          )}
                        </div>

                        <div>
                          <h3 className="text-lg font-semibold text-[#181C18] leading-snug group-hover:text-[#165A3E] transition-colors">
                            {lang === 'ps' ? fruit.name : fruit.nameEn}
                          </h3>
                          <p className="text-xs text-[#5C645C] mt-0.5 line-clamp-2">
                            {lang === 'ps' ? fruit.description : fruit.descriptionEn}
                          </p>
                        </div>

                        <div className="text-[11px] font-mono tabular-nums text-[#5C645C] pt-1">
                          {fruit.nutrition.calories} kcal · Vit C {fruit.nutrition.vitaminC} · {days}d {t(lang, 'تازه', 'fresh')}
                        </div>

                        {(days <= 5 || lowStock) && (
                          <div className="text-xs text-[#A62C38] font-medium inline-flex items-center gap-1">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span>
                              {days <= 5
                                ? t(lang, `په ${days} ورځو کې ختمېږي`, `Expires in ${days}d`)
                                : t(lang, `کم سټاک: ${fruit.stockKg} kg`, `Low stock: ${fruit.stockKg} kg`)}
                            </span>
                          </div>
                        )}
                      </div>
                    </button>

                    <div className="px-5 pb-5 pt-3 border-t border-[#E5E2DC] flex items-center justify-between gap-2">
                      <div>
                        <div className="text-base font-mono font-semibold tabular-nums text-[#165A3E]">
                          PKR {fruit.pricePerKg.toLocaleString()}
                          <span className="text-xs font-sans font-normal text-[#5C645C]"> / {fruit.unit}</span>
                        </div>
                        <div className="text-[11px] font-mono tabular-nums text-[#5C645C]">
                          {t(lang, 'جمله:', 'Whls:')} {fruit.wholesalePrice}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => toggleCompare(fruit.id)}
                          title={t(lang, 'پرتله کول', 'Compare')}
                          className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                            isCompared
                              ? 'bg-[#181C18] text-white border-[#181C18]'
                              : 'border-[#D8D4CC] text-[#5C645C] hover:text-[#181C18]'
                          }`}
                        >
                          <Scale className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => addToCart(fruit, 1)}
                          className="px-3.5 py-2 bg-[#165A3E] text-white text-xs font-semibold rounded-lg hover:bg-[#124831] transition-colors whitespace-nowrap cursor-pointer"
                        >
                          {t(lang, 'اضافه کړئ', 'Add')}
                        </button>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </section>
        )}

        {view === 'rates' && (
          <MarketRatesView
            lang={lang}
            rates={rates}
            isAdmin={isAdmin}
            onUpdateRate={handleUpdateRate}
          />
        )}

        {view === 'alerts' && <AlertsView lang={lang} fruits={fruits} />}

        {view === 'compare' && (
          <CompareView
            lang={lang}
            fruits={fruits}
            compareIds={compareIds}
            onToggleCompare={toggleCompare}
            onSelectFruit={setSelectedFruit}
          />
        )}

        {view === 'history' && (
          <PriceHistoryView
            lang={lang}
            fruits={fruits}
            isAdmin={isAdmin}
            onAppendPricePoint={handleAppendPricePoint}
          />
        )}

        {view === 'farmers' && (
          <FarmersView
            lang={lang}
            farmers={farmers}
            fruits={fruits}
            onSelectFruit={setSelectedFruit}
          />
        )}

        {view === 'invoices' && (
          <InvoicesView
            lang={lang}
            orders={orders}
            isSignedIn={Boolean(user)}
            onRequestSignIn={() => void handleSignIn()}
          />
        )}

        {view === 'reports' && (
          <ReportsView
            lang={lang}
            fruits={fruits}
            rates={rates}
            farmers={farmers}
            orders={orders}
          />
        )}

        {view === 'trust' && (
          <TrustGuardView
            lang={lang}
            fruits={fruits}
            farmers={farmers}
            isAdmin={isAdmin}
            onToggleFarmerVerified={handleToggleFarmerVerified}
            onToggleFruitFeatured={handleToggleFruitFeatured}
          />
        )}

        {view === 'backup' && (
          <BackupRestoreView
            lang={lang}
            fruits={fruits}
            farmers={farmers}
            rates={rates}
            orders={orders}
            complaints={complaints}
            isAdmin={isAdmin}
            onRestoreBackup={handleRestoreBackup}
          />
        )}

        {view === 'support' && (
          <SupportView
            lang={lang}
            complaints={complaints}
            isSignedIn={Boolean(user)}
            isAdmin={isAdmin}
            defaultType={supportPreset.type}
            defaultTargetId={supportPreset.targetId}
            onRequestSignIn={() => void handleSignIn()}
            onSubmitComplaint={handleSubmitComplaint}
            onResolveComplaint={handleResolveComplaint}
          />
        )}

        {view === 'sitemap' && <SitemapView lang={lang} onNavigate={setView} />}
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-[#E5E2DC] bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#5C645C]">
          <div>
            © {new Date().getFullYear()} Pishin Fruit Market Online · پشین، بلوچستان
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button onClick={() => setView('sitemap')} className="hover:text-[#165A3E] cursor-pointer">
              {t(lang, 'د پاڼو نقشه', 'Sitemap')}
            </button>
            <button onClick={() => setView('trust')} className="hover:text-[#165A3E] cursor-pointer">
              {t(lang, 'باور او امنیت', 'Trust Guard')}
            </button>
            <button onClick={() => setView('support')} className="hover:text-[#165A3E] cursor-pointer">
              {t(lang, 'اړیکه او شکایات', 'Contact & Complaints')}
            </button>
            <a
              href={buildWhatsAppUrl(MARKET_WHATSAPP, 'Salam Pishin Fruit Market Online!')}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#165A3E]"
            >
              WhatsApp
            </a>
          </div>
        </div>
      </footer>

      {/* Toast Feedback */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 bg-[#181C18] text-white text-xs font-medium rounded-lg shadow-lg whitespace-nowrap">
          {toast}
        </div>
      )}

      {/* Animated Fruit Detail Modal */}
      <FruitDetailModal
        fruit={selectedFruit}
        lang={lang}
        isCompared={selectedFruit ? compareIds.includes(selectedFruit.id) : false}
        onClose={() => setSelectedFruit(null)}
        onAddToCart={addToCart}
        onToggleCompare={toggleCompare}
        onFlagFraud={(fruit) => {
          setSelectedFruit(null);
          setSupportPreset({ type: 'fraud', targetId: fruit.id });
          setView('support');
        }}
        farmerWhatsApp={selectedFarmerWhatsApp}
      />

      {/* Cart & Checkout Drawer */}
      <CartDrawer
        open={cartOpen}
        lang={lang}
        items={cart}
        userName={user?.displayName || ''}
        isSignedIn={Boolean(user)}
        onClose={() => setCartOpen(false)}
        onUpdateQty={(fruitId, qtyKg) =>
          setCart((prev) =>
            prev.map((e) => (e.fruit.id === fruitId ? { ...e, qtyKg } : e))
          )
        }
        onRemove={(fruitId) =>
          setCart((prev) => prev.filter((e) => e.fruit.id !== fruitId))
        }
        onRequestSignIn={() => void handleSignIn()}
        onPlaceOrder={handlePlaceOrder}
      />
    </div>
  );
}
