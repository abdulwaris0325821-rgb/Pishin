import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  FileDown,
  MessageCircle,
  Minus,
  Plus,
  Scale,
  Trash2,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { Fruit, Language, MarketRate } from '../types';
import { MARKET_WHATSAPP } from '../types';
import { buildWhatsAppUrl, daysUntil } from '../data/seedData';
import { t } from '../utils/i18n';
import { exportRatesPdf } from '../utils/exports';

/* -------------------------------------------------------------------------- */
/* Daily Market Rates View                                                    */
/* -------------------------------------------------------------------------- */
export function MarketRatesView({
  lang,
  rates,
  isAdmin,
  onUpdateRate,
}: {
  lang: Language;
  rates: MarketRate[];
  isAdmin: boolean;
  onUpdateRate: (rate: MarketRate, modalPrice: number, minPrice: number, maxPrice: number) => Promise<void>;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftMin, setDraftMin] = useState('');
  const [draftMax, setDraftMax] = useState('');
  const [draftModal, setDraftModal] = useState('');
  const [saving, setSaving] = useState(false);

  const whatsappSummary = useMemo(() => {
    const lines = rates.map(
      (r) => `• ${r.fruitNameEn}: PKR ${r.modalPrice}/${r.unit} (${r.minPrice}-${r.maxPrice})`
    );
    return `Pishin Fruit Market — Daily Mandi Rates (${new Date().toISOString().slice(0, 10)})\n${lines.join('\n')}`;
  }, [rates]);

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5E2DC] pb-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-[#181C18]">
            {t(lang, 'د پشین منډيي ورځني نرخونه', 'Daily Pishin Mandi Rates')}
          </h2>
          <p className="text-sm text-[#5C645C] mt-1">
            {t(
              lang,
              'تازه عمده او پرچون نرخونه په پاکستانۍ روپیو کې (PKR).',
              'Today’s wholesale and retail modal prices across Pishin Fruit Market (PKR).'
            )}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <a
            href={buildWhatsAppUrl(MARKET_WHATSAPP, whatsappSummary)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold border border-[#165A3E] text-[#165A3E] rounded-lg hover:bg-[#EDF5F1] whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4" />
            {t(lang, 'په WhatsApp شریکول', 'Share on WhatsApp')}
          </a>
          <button
            onClick={() => exportRatesPdf(rates)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#165A3E] text-white rounded-lg hover:bg-[#124831] whitespace-nowrap cursor-pointer"
          >
            <FileDown className="w-4 h-4" />
            {t(lang, 'PDF ډاونلوډ', 'Export PDF')}
          </button>
        </div>
      </div>

      <div className="bg-white border border-[#E5E2DC] rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#E5E2DC] bg-[#F8F7F4] text-xs font-semibold text-[#5C645C]">
              <th className="text-start py-3.5 px-4">{t(lang, 'میوه', 'Fruit')}</th>
              <th className="text-end py-3.5 px-4">{t(lang, 'لږ تر لږه', 'Min (PKR)')}</th>
              <th className="text-end py-3.5 px-4">{t(lang, 'زیات نه زیات', 'Max (PKR)')}</th>
              <th className="text-end py-3.5 px-4">{t(lang, 'نننی نرخ', 'Modal Rate')}</th>
              <th className="text-end py-3.5 px-4">{t(lang, 'بدلون', 'Change')}</th>
              <th className="text-end py-3.5 px-4">{t(lang, 'نېټه', 'Date')}</th>
              {isAdmin && <th className="text-end py-3.5 px-4">{t(lang, 'سمون', 'Action')}</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E2DC]">
            {rates.map((r) => {
              const diff = r.modalPrice - r.prevPrice;
              const isEditing = editingId === r.id;
              return (
                <tr key={r.id} className="hover:bg-[#FAF9F6] transition-colors">
                  <td className="py-3.5 px-4 font-medium text-[#181C18]">
                    <div>{lang === 'ps' ? r.fruitName : r.fruitNameEn}</div>
                    <div className="text-xs text-[#5C645C] font-normal">
                      {lang === 'ps' ? r.fruitNameEn : r.fruitName} · {r.unit}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-end font-mono tabular-nums text-[#384038]">
                    {isEditing ? (
                      <input
                        type="number"
                        value={draftMin}
                        onChange={(e) => setDraftMin(e.target.value)}
                        className="w-20 px-2 py-1 border border-[#D8D4CC] rounded text-end"
                      />
                    ) : (
                      r.minPrice.toLocaleString()
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-end font-mono tabular-nums text-[#384038]">
                    {isEditing ? (
                      <input
                        type="number"
                        value={draftMax}
                        onChange={(e) => setDraftMax(e.target.value)}
                        className="w-20 px-2 py-1 border border-[#D8D4CC] rounded text-end"
                      />
                    ) : (
                      r.maxPrice.toLocaleString()
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-end font-mono tabular-nums font-semibold text-[#165A3E]">
                    {isEditing ? (
                      <input
                        type="number"
                        value={draftModal}
                        onChange={(e) => setDraftModal(e.target.value)}
                        className="w-20 px-2 py-1 border border-[#165A3E] rounded text-end"
                      />
                    ) : (
                      `PKR ${r.modalPrice.toLocaleString()}`
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-end font-mono tabular-nums">
                    {diff > 0 ? (
                      <span className="inline-flex items-center gap-1 text-[#A62C38] text-xs font-medium">
                        <ArrowUpRight className="w-3.5 h-3.5" />+{diff}
                      </span>
                    ) : diff < 0 ? (
                      <span className="inline-flex items-center gap-1 text-[#165A3E] text-xs font-medium">
                        <ArrowDownRight className="w-3.5 h-3.5" />
                        {diff}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[#5C645C] text-xs">
                        <Minus className="w-3.5 h-3.5" />0
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-end font-mono tabular-nums text-xs text-[#5C645C]">
                    {r.date}
                  </td>
                  {isAdmin && (
                    <td className="py-3.5 px-4 text-end">
                      {isEditing ? (
                        <div className="inline-flex gap-1.5">
                          <button
                            disabled={saving}
                            onClick={async () => {
                              setSaving(true);
                              await onUpdateRate(
                                r,
                                Number(draftModal) || r.modalPrice,
                                Number(draftMin) || r.minPrice,
                                Number(draftMax) || r.maxPrice
                              );
                              setSaving(false);
                              setEditingId(null);
                            }}
                            className="px-2.5 py-1 bg-[#165A3E] text-white text-xs rounded cursor-pointer"
                          >
                            {t(lang, 'ثبت', 'Save')}
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            className="px-2 py-1 text-xs border border-[#D8D4CC] rounded cursor-pointer"
                          >
                            ×
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setEditingId(r.id);
                            setDraftMin(String(r.minPrice));
                            setDraftMax(String(r.maxPrice));
                            setDraftModal(String(r.modalPrice));
                          }}
                          className="text-xs font-medium text-[#165A3E] hover:underline cursor-pointer"
                        >
                          {t(lang, 'سمول', 'Edit')}
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Expiry Date & Stock Alerts View                                            */
/* -------------------------------------------------------------------------- */
export function AlertsView({
  lang,
  fruits,
}: {
  lang: Language;
  fruits: Fruit[];
}) {
  const [filter, setFilter] = useState<'all' | 'expiry' | 'stock'>('all');

  const alerts = useMemo(() => {
    return fruits
      .map((f) => {
        const days = daysUntil(f.expiryDate);
        const lowStock = f.stockKg <= f.lowStockThreshold;
        const expiring = days <= 7;
        return { fruit: f, days, lowStock, expiring };
      })
      .filter((item) => {
        if (filter === 'expiry') return item.expiring;
        if (filter === 'stock') return item.lowStock;
        return item.expiring || item.lowStock;
      })
      .sort((a, b) => a.days - b.days);
  }, [fruits, filter]);

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5E2DC] pb-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-[#181C18]">
            {t(lang, 'د ختمېدو نېټه او سټاک خبرتیاوې', 'Expiry Date & Stock Alerts')}
          </h2>
          <p className="text-sm text-[#5C645C] mt-1">
            {t(
              lang,
              'هغه میوې چې ژر ختمېږي یا یې سټاک کم شوی دی؛ مستقیم په WhatsApp خبرتیا واستوئ.',
              'Monitor produce nearing expiry or dropping below restock thresholds and send instant WhatsApp alerts.'
            )}
          </p>
        </div>
        <div className="inline-flex items-center p-1 bg-[#EAE6DE] rounded-lg shrink-0">
          {([
            ['all', t(lang, 'ټولې خبرتیاوې', 'All Alerts')],
            ['expiry', t(lang, 'د ختمېدو نېټه', 'Expiring')],
            ['stock', t(lang, 'کم سټاک', 'Low Stock')],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                filter === key ? 'bg-white text-[#181C18] shadow-sm' : 'text-[#5C645C] hover:text-[#181C18]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {alerts.length === 0 ? (
        <div className="bg-white border border-[#E5E2DC] rounded-xl p-10 text-center text-sm text-[#5C645C]">
          {t(lang, 'اوسمهال هیڅ عاجله خبرتیا نشته. ټول سټاک تازه او پوره دی.', 'No active alerts right now. All inventory is fresh and well stocked.')}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {alerts.map(({ fruit, days, lowStock, expiring }) => (
            <div
              key={fruit.id}
              className="bg-white border border-[#E5E2DC] rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start gap-4">
                <img
                  src={fruit.imageUrl}
                  alt={fruit.nameEn}
                  className="w-20 h-16 rounded-lg object-cover bg-[#EAE6DE] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 text-xs text-[#A62C38] font-semibold mb-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>
                      {expiring && lowStock
                        ? t(lang, 'ژر ختمېدونکی او کم سټاک', 'Expiring & Low Stock')
                        : expiring
                        ? t(lang, 'د ختمېدو خبرتیا', 'Expiry Alert')
                        : t(lang, 'کم سټاک خبرتیا', 'Low Stock Alert')}
                    </span>
                  </div>
                  <h3 className="font-semibold text-[#181C18] truncate">
                    {lang === 'ps' ? fruit.name : fruit.nameEn}
                  </h3>
                  <div className="text-xs text-[#5C645C] mt-1 font-mono tabular-nums">
                    {t(lang, 'پاتې سټاک:', 'Stock:')} {fruit.stockKg} kg / {t(lang, 'حد:', 'Min:')} {fruit.lowStockThreshold} kg
                    <span className="mx-1.5">·</span>
                    {t(lang, 'ختمېدل:', 'Expires:')} {fruit.expiryDate} ({days}d)
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-[#E5E2DC]">
                <span className="text-xs text-[#5C645C]">{fruit.farmerName}</span>
                <a
                  href={buildWhatsAppUrl(
                    MARKET_WHATSAPP,
                    `ALERT — Pishin Fruit Market\nProduct: ${fruit.nameEn}\nStock: ${fruit.stockKg}kg (Threshold ${fruit.lowStockThreshold}kg)\nExpiry: ${fruit.expiryDate} (${days} days left)\nAction: ${expiring ? 'Run clearance discount immediately' : 'Contact farmer for restock'}.`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#165A3E] text-white text-xs font-medium rounded-lg hover:bg-[#124831]"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  {t(lang, 'WhatsApp خبرتیا', 'Send WhatsApp Alert')}
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Product Compare View                                                       */
/* -------------------------------------------------------------------------- */
export function CompareView({
  lang,
  fruits,
  compareIds,
  onToggleCompare,
  onSelectFruit,
}: {
  lang: Language;
  fruits: Fruit[];
  compareIds: string[];
  onToggleCompare: (fruitId: string) => void;
  onSelectFruit: (fruit: Fruit) => void;
}) {
  const selected = fruits.filter((f) => compareIds.includes(f.id));
  const candidates = fruits.filter((f) => !compareIds.includes(f.id));

  return (
    <section className="space-y-6">
      <div className="border-b border-[#E5E2DC] pb-4">
        <h2 className="text-2xl font-display font-bold text-[#181C18]">
          {t(lang, 'د محصولاتو پرتله کول (Compare)', 'Compare Fruits Side by Side')}
        </h2>
        <p className="text-sm text-[#5C645C] mt-1">
          {t(
            lang,
            'تر ۳ پورې میوې انتخاب کړئ ترڅو نرخ، درجه، غذایي ارزښت او د ختمېدو وخت یې پرتله کړئ.',
            'Select up to 3 fruits to compare retail rate, wholesale margin, origin, freshness window, and nutrition.'
          )}
        </p>
      </div>

      {candidates.length > 0 && selected.length < 3 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-[#5C645C]">{t(lang, 'زیاتول:', 'Add to compare:')}</span>
          {candidates.map((f) => (
            <button
              key={f.id}
              onClick={() => onToggleCompare(f.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-[#D8D4CC] rounded-lg bg-white hover:border-[#165A3E] text-[#181C18] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-[#165A3E]" />
              {lang === 'ps' ? f.name : f.nameEn}
            </button>
          ))}
        </div>
      )}

      {selected.length === 0 ? (
        <div className="bg-white border border-[#E5E2DC] rounded-xl p-12 text-center space-y-3">
          <Scale className="w-8 h-8 text-[#5C645C] mx-auto" />
          <p className="text-sm text-[#5C645C]">
            {t(lang, 'له پورته لیست څخه میوې انتخاب کړئ.', 'Pick fruits from above or from the catalog to compare.')}
          </p>
        </div>
      ) : (
        <div className="bg-white border border-[#E5E2DC] rounded-xl overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#E5E2DC]">
                <th className="text-start p-4 text-xs font-semibold text-[#5C645C] w-44">
                  {t(lang, 'ځانګړتیا', 'Attribute')}
                </th>
                {selected.map((f) => (
                  <th key={f.id} className="p-4 text-start min-w-[200px]">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        onClick={() => onSelectFruit(f)}
                        className="text-start hover:underline cursor-pointer"
                      >
                        <img
                          src={f.imageUrl}
                          alt={f.nameEn}
                          className="w-full aspect-[4/3] rounded-lg object-cover bg-[#EAE6DE] mb-2"
                        />
                        <div className="font-semibold text-[#181C18]">
                          {lang === 'ps' ? f.name : f.nameEn}
                        </div>
                      </button>
                      <button
                        onClick={() => onToggleCompare(f.id)}
                        className="p-1.5 text-[#5C645C] hover:text-[#A62C38] cursor-pointer"
                        aria-label="Remove from compare"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E2DC]">
              {[
                { label: t(lang, 'پرچون نرخ (PKR/kg)', 'Retail Price'), fn: (f: Fruit) => `PKR ${f.pricePerKg.toLocaleString()}` },
                { label: t(lang, 'جمله نرخ (PKR/kg)', 'Wholesale Price'), fn: (f: Fruit) => `PKR ${f.wholesalePrice.toLocaleString()}` },
                { label: t(lang, 'درجه', 'Grade'), fn: (f: Fruit) => f.grade },
                { label: t(lang, 'سیمه', 'Origin'), fn: (f: Fruit) => f.village },
                { label: t(lang, 'بزګر', 'Farmer'), fn: (f: Fruit) => f.farmerName },
                { label: t(lang, 'موجود سټاک', 'Stock'), fn: (f: Fruit) => `${f.stockKg} kg` },
                { label: t(lang, 'پاتې ورځې', 'Freshness Left'), fn: (f: Fruit) => `${daysUntil(f.expiryDate)} days` },
                { label: t(lang, 'کالوري (۱۰۰ ګرامه)', 'Calories / 100g'), fn: (f: Fruit) => `${f.nutrition.calories} kcal` },
                { label: t(lang, 'ویټامین C', 'Vitamin C'), fn: (f: Fruit) => f.nutrition.vitaminC },
                { label: t(lang, 'فایبر', 'Fiber'), fn: (f: Fruit) => f.nutrition.fiber },
                { label: t(lang, 'پوټاشیم', 'Potassium'), fn: (f: Fruit) => f.nutrition.potassium },
                { label: t(lang, 'تصدیق', 'Verification'), fn: (f: Fruit) => (f.verified ? t(lang, 'تصدیق شوی', 'Verified') : t(lang, 'ناڅرګند', 'Pending')) },
              ].map((row) => (
                <tr key={row.label}>
                  <td className="p-3.5 px-4 text-xs font-medium text-[#5C645C] bg-[#FAF9F6]">{row.label}</td>
                  {selected.map((f) => (
                    <td key={f.id} className="p-3.5 px-4 font-mono tabular-nums text-xs text-[#181C18]">
                      {row.fn(f)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Price History View                                                         */
/* -------------------------------------------------------------------------- */
export function PriceHistoryView({
  lang,
  fruits,
  isAdmin,
  onAppendPricePoint,
}: {
  lang: Language;
  fruits: Fruit[];
  isAdmin: boolean;
  onAppendPricePoint: (fruit: Fruit, price: number, wholesale: number) => Promise<void>;
}) {
  const [selectedId, setSelectedId] = useState(fruits[0]?.id ?? '');
  const activeFruit = fruits.find((f) => f.id === selectedId) ?? fruits[0];
  const [newRetail, setNewRetail] = useState('');
  const [newWholesale, setNewWholesale] = useState('');
  const [saving, setSaving] = useState(false);

  if (!activeFruit) return null;

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5E2DC] pb-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-[#181C18]">
            {t(lang, 'د خرڅلاو د نرخونو تاریخچه', 'Sales & Price History')}
          </h2>
          <p className="text-sm text-[#5C645C] mt-1">
            {t(
              lang,
              'د وخت په اوږدو کې د عمده او پرچون نرخونو بدلون وڅارئ.',
              'Track retail and wholesale PKR trends across Pishin orchard harvests.'
            )}
          </p>
        </div>
        <select
          value={activeFruit.id}
          onChange={(e) => setSelectedId(e.target.value)}
          className="px-3 py-2 text-sm border border-[#D8D4CC] rounded-lg bg-white text-[#181C18] focus:outline-none focus:ring-2 focus:ring-[#165A3E]"
        >
          {fruits.map((f) => (
            <option key={f.id} value={f.id}>
              {lang === 'ps' ? f.name : f.nameEn}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white border border-[#E5E2DC] rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="font-semibold text-[#181C18]">
              {lang === 'ps' ? activeFruit.name : activeFruit.nameEn}
            </h3>
            <p className="text-xs text-[#5C645C]">{activeFruit.village} · {activeFruit.variety}</p>
          </div>
          <div className="flex gap-6 font-mono tabular-nums text-sm">
            <div>
              <span className="text-xs text-[#5C645C] block">{t(lang, 'اوسنی پرچون', 'Retail')}</span>
              <span className="font-semibold text-[#165A3E]">PKR {activeFruit.pricePerKg}</span>
            </div>
            <div>
              <span className="text-xs text-[#5C645C] block">{t(lang, 'اوسنی جمله', 'Wholesale')}</span>
              <span className="font-semibold text-[#181C18]">PKR {activeFruit.wholesalePrice}</span>
            </div>
          </div>
        </div>

        <div className="h-72 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={activeFruit.priceHistory}>
              <defs>
                <linearGradient id="histRetail" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#165A3E" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#165A3E" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="histWholesale" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7C6D58" stopOpacity={0.18} />
                  <stop offset="95%" stopColor="#7C6D58" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#EAE6DE" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Area
                type="monotone"
                dataKey="price"
                name={t(lang, 'پرچون (PKR)', 'Retail (PKR)')}
                stroke="#165A3E"
                strokeWidth={2}
                fill="url(#histRetail)"
              />
              <Area
                type="monotone"
                dataKey="wholesale"
                name={t(lang, 'جمله (PKR)', 'Wholesale (PKR)')}
                stroke="#7C6D58"
                strokeWidth={2}
                fill="url(#histWholesale)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {isAdmin && (
          <form
            className="mt-6 pt-5 border-t border-[#E5E2DC] flex flex-wrap items-end gap-3"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!newRetail || !newWholesale) return;
              setSaving(true);
              await onAppendPricePoint(activeFruit, Number(newRetail), Number(newWholesale));
              setNewRetail('');
              setNewWholesale('');
              setSaving(false);
            }}
          >
            <div>
              <label className="block text-xs text-[#5C645C] mb-1">
                {t(lang, 'نوی پرچون نرخ', 'New Retail (PKR)')}
              </label>
              <input
                type="number"
                required
                value={newRetail}
                onChange={(e) => setNewRetail(e.target.value)}
                className="w-36 px-3 py-2 text-sm border border-[#D8D4CC] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs text-[#5C645C] mb-1">
                {t(lang, 'نوی جمله نرخ', 'New Wholesale (PKR)')}
              </label>
              <input
                type="number"
                required
                value={newWholesale}
                onChange={(e) => setNewWholesale(e.target.value)}
                className="w-36 px-3 py-2 text-sm border border-[#D8D4CC] rounded-lg"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 bg-[#165A3E] text-white text-sm font-medium rounded-lg hover:bg-[#124831] cursor-pointer"
            >
              {saving ? t(lang, 'ثبتېږي...', 'Saving...') : t(lang, 'نرخ ثبت کړئ', 'Record Price Point')}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
