import { useEffect, useState } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  MessageCircle,
  MapPin,
  Star,
  FileDown,
  FileSpreadsheet,
  Upload,
  Download,
  QrCode,
  ArrowRight,
  CheckCircle2,
  Map,
} from 'lucide-react';
import type {
  AppView,
  Complaint,
  Farmer,
  Fruit,
  Language,
  MarketRate,
  Order,
} from '../types';
import { MARKET_WHATSAPP } from '../types';
import { buildWhatsAppUrl } from '../data/seedData';
import { t, WORKSPACE_TABS } from '../utils/i18n';
import {
  downloadJsonBackup,
  exportFullExcel,
  exportInventoryPdf,
  exportInvoicePdf,
  exportRatesPdf,
  generateQrDataUrl,
} from '../utils/exports';

/* -------------------------------------------------------------------------- */
/* Farmers Directory & Dedicated Profile Page                                 */
/* -------------------------------------------------------------------------- */
export function FarmersView({
  lang,
  farmers,
  fruits,
  onSelectFruit,
}: {
  lang: Language;
  farmers: Farmer[];
  fruits: Fruit[];
  onSelectFruit: (fruit: Fruit) => void;
}) {
  const [selectedFarmerId, setSelectedFarmerId] = useState<string | null>(null);
  const activeFarmer = farmers.find((f) => f.id === selectedFarmerId) ?? null;

  if (activeFarmer) {
    const farmFruits = fruits.filter((f) => f.farmerId === activeFarmer.id);
    return (
      <section className="space-y-6">
        <button
          onClick={() => setSelectedFarmerId(null)}
          className="text-sm font-medium text-[#165A3E] hover:underline inline-flex items-center gap-1 cursor-pointer"
        >
          ← {t(lang, 'ټولو بزګرانو ته بېرته', 'Back to All Farmers')}
        </button>

        <div className="bg-white border border-[#E5E2DC] rounded-xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 text-xs text-[#5C645C]">
              <MapPin className="w-3.5 h-3.5 text-[#165A3E]" />
              <span>{activeFarmer.village}</span>
              <span aria-hidden="true">·</span>
              <span>
                {activeFarmer.yearsActive} {t(lang, 'کاله تجربه', 'years active')}
              </span>
              <span aria-hidden="true">·</span>
              <span className={activeFarmer.verified ? 'text-[#165A3E] font-medium' : 'text-[#A62C38] font-medium'}>
                {activeFarmer.verified
                  ? t(lang, 'تصدیق شوی باغدار', 'Verified Orchard')
                  : t(lang, 'د تایید په حال کې', 'Pending Review')}
              </span>
            </div>
            <h2 className="text-3xl font-display font-bold text-[#181C18]">
              {lang === 'ps' ? activeFarmer.name : activeFarmer.nameEn}
            </h2>
            <div className="text-sm font-medium text-[#165A3E]">{activeFarmer.orchardName}</div>
            <p className="text-sm text-[#384038] leading-relaxed">
              {lang === 'ps' ? activeFarmer.bio : activeFarmer.bioEn}
            </p>
          </div>
          <div className="flex flex-col gap-3 shrink-0 min-w-[200px]">
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="p-3 rounded-lg bg-[#F8F7F4] border border-[#E5E2DC]">
                <div className="text-lg font-mono font-semibold tabular-nums text-[#165A3E]">
                  {activeFarmer.trustScore}%
                </div>
                <div className="text-[11px] text-[#5C645C]">{t(lang, 'د باور کچه', 'Trust Score')}</div>
              </div>
              <div className="p-3 rounded-lg bg-[#F8F7F4] border border-[#E5E2DC]">
                <div className="text-lg font-mono font-semibold tabular-nums text-[#181C18]">
                  {activeFarmer.rating.toFixed(1)}
                </div>
                <div className="text-[11px] text-[#5C645C]">{t(lang, 'درجه بندي', 'Rating')}</div>
              </div>
            </div>
            <a
              href={buildWhatsAppUrl(
                activeFarmer.whatsapp,
                `Salam ${activeFarmer.nameEn}! I saw your orchard profile on Pishin Fruit Market Online.`
              )}
              target="_blank"
              rel="noreferrer"
              className="py-2.5 px-4 bg-[#165A3E] text-white text-sm font-medium rounded-lg hover:bg-[#124831] flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              {t(lang, 'په WhatsApp اړیکه', 'Message on WhatsApp')}
            </a>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-[#181C18]">
            {t(lang, 'د دې باغدار موجودې میوې', 'Orchard Harvest Listings')} ({farmFruits.length})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {farmFruits.map((fruit) => (
              <button
                key={fruit.id}
                onClick={() => onSelectFruit(fruit)}
                className="text-start bg-white border border-[#E5E2DC] rounded-xl overflow-hidden hover:-translate-y-0.5 hover:shadow-md transition-all cursor-pointer"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#EAE6DE]">
                  <img src={fruit.imageUrl} alt={fruit.nameEn} className="w-full h-full object-cover" />
                </div>
                <div className="p-4">
                  <div className="text-xs text-[#5C645C]">{fruit.variety} · Grade {fruit.grade}</div>
                  <div className="font-semibold text-[#181C18] mt-0.5">
                    {lang === 'ps' ? fruit.name : fruit.nameEn}
                  </div>
                  <div className="mt-2 font-mono tabular-nums text-sm font-semibold text-[#165A3E]">
                    PKR {fruit.pricePerKg.toLocaleString()} / {fruit.unit}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div className="border-b border-[#E5E2DC] pb-4">
        <h2 className="text-2xl font-display font-bold text-[#181C18]">
          {t(lang, 'د پشین تصدیق شوي بزګران', 'Pishin Orchard Farmers')}
        </h2>
        <p className="text-sm text-[#5C645C] mt-1">
          {t(
            lang,
            'د هر بزګر پر نوم کلیک وکړئ ترڅو د هغه ځانګړې پروفایل پاڼه او باغونه وګورئ.',
            'Select any orchard grower to view their dedicated profile, verification score, and fresh harvest listings.'
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {farmers.map((fm) => (
          <div
            key={fm.id}
            className="bg-white border border-[#E5E2DC] rounded-xl p-6 flex flex-col justify-between gap-4 hover:shadow-sm transition-shadow"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-[#5C645C] inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {fm.village}
                </span>
                <span
                  className={`inline-flex items-center gap-1 font-medium ${
                    fm.verified ? 'text-[#165A3E]' : 'text-[#A62C38]'
                  }`}
                >
                  {fm.verified ? <ShieldCheck className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5" />}
                  {fm.verified ? t(lang, 'تصدیق شوی', 'Verified') : t(lang, 'د تایید انتظار', 'Pending')}
                </span>
              </div>
              <h3 className="text-xl font-display font-bold text-[#181C18]">
                {lang === 'ps' ? fm.name : fm.nameEn}
              </h3>
              <div className="text-xs font-medium text-[#165A3E]">{fm.orchardName}</div>
              <p className="text-sm text-[#384038] line-clamp-2">
                {lang === 'ps' ? fm.bio : fm.bioEn}
              </p>
            </div>
            <div className="pt-4 border-t border-[#E5E2DC] flex items-center justify-between">
              <div className="flex items-center gap-3 text-xs font-mono tabular-nums text-[#5C645C]">
                <span className="inline-flex items-center gap-1 text-[#181C18]">
                  <Star className="w-3.5 h-3.5 text-amber-600 fill-amber-500" />
                  {fm.rating.toFixed(1)}
                </span>
                <span>·</span>
                <span>{fm.totalSales} {t(lang, 'خرڅلاو', 'orders')}</span>
              </div>
              <button
                onClick={() => setSelectedFarmerId(fm.id)}
                className="text-xs font-semibold text-[#165A3E] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                {t(lang, 'پروفایل وګورئ', 'View Profile')}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* QR Code Product Invoices View                                              */
/* -------------------------------------------------------------------------- */
function OrderQrCard({ lang, order }: { lang: Language; order: Order }) {
  const [qrUrl, setQrUrl] = useState('');
  useEffect(() => {
    void generateQrDataUrl(order.qrPayload).then(setQrUrl);
  }, [order.qrPayload]);

  return (
    <div className="bg-white border border-[#E5E2DC] rounded-xl p-5 flex flex-col sm:flex-row gap-5 items-start sm:items-center justify-between">
      <div className="flex items-start gap-4">
        {qrUrl ? (
          <img
            src={qrUrl}
            alt={`QR for ${order.invoiceNumber}`}
            className="w-24 h-24 rounded-lg border border-[#E5E2DC] p-1 bg-white shrink-0"
          />
        ) : (
          <div className="w-24 h-24 rounded-lg border border-[#E5E2DC] bg-[#F8F7F4] flex items-center justify-center shrink-0">
            <QrCode className="w-6 h-6 text-[#5C645C]" />
          </div>
        )}
        <div className="space-y-1">
          <div className="font-mono text-sm font-semibold text-[#165A3E] tabular-nums">
            {order.invoiceNumber}
          </div>
          <div className="text-sm font-medium text-[#181C18]">
            {order.buyerName} · {order.buyerPhone}
          </div>
          <div className="text-xs text-[#5C645C]">{order.buyerAddress}</div>
          <div className="text-xs font-mono tabular-nums text-[#384038] pt-1">
            {order.items.length} {t(lang, 'توکي', 'items')} · PKR {order.total.toLocaleString()} · {order.status.toUpperCase()}
          </div>
        </div>
      </div>
      <div className="flex flex-col sm:items-end gap-2 w-full sm:w-auto">
        <button
          onClick={() => void exportInvoicePdf(order)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#165A3E] text-white text-xs font-semibold rounded-lg hover:bg-[#124831] cursor-pointer whitespace-nowrap"
        >
          <FileDown className="w-4 h-4" />
          {t(lang, 'QR PDF انوائس', 'Download QR PDF')}
        </button>
        <a
          href={buildWhatsAppUrl(
            order.buyerPhone,
            `Pishin Fruit Market Invoice ${order.invoiceNumber}\nTotal: PKR ${order.total}\nStatus: ${order.status}\nVerify: ${order.qrPayload}`
          )}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center justify-center gap-2 px-4 py-2 border border-[#165A3E] text-[#165A3E] text-xs font-semibold rounded-lg hover:bg-[#EDF5F1] whitespace-nowrap"
        >
          <MessageCircle className="w-4 h-4" />
          {t(lang, 'WhatsApp لیږل', 'Send via WhatsApp')}
        </a>
      </div>
    </div>
  );
}

export function InvoicesView({
  lang,
  orders,
  isSignedIn,
  onRequestSignIn,
}: {
  lang: Language;
  orders: Order[];
  isSignedIn: boolean;
  onRequestSignIn: () => void;
}) {
  return (
    <section className="space-y-6">
      <div className="border-b border-[#E5E2DC] pb-4">
        <h2 className="text-2xl font-display font-bold text-[#181C18]">
          {t(lang, 'د QR Code لرونکي محصول انوائسونه', 'QR Code Product Invoices')}
        </h2>
        <p className="text-sm text-[#5C645C] mt-1">
          {t(
            lang,
            'هر فرمایش ځانګړی تصدیق کوونکی QR کوډ او د PDF انوائس لري.',
            'Every order includes a scannable authenticity QR code and downloadable PDF receipt.'
          )}
        </p>
      </div>

      {!isSignedIn ? (
        <div className="bg-white border border-[#E5E2DC] rounded-xl p-10 text-center space-y-4">
          <QrCode className="w-9 h-9 text-[#165A3E] mx-auto" />
          <p className="text-sm text-[#5C645C]">
            {t(lang, 'د خپلو انوائسونو لیدلو لپاره مهرباني وکړئ Google ته ننوځئ.', 'Sign in with Google to view your private QR code invoices.')}
          </p>
          <button
            onClick={onRequestSignIn}
            className="px-5 py-2.5 bg-[#165A3E] text-white text-sm font-semibold rounded-lg hover:bg-[#124831] cursor-pointer"
          >
            {t(lang, 'په Google ننوتل', 'Sign in with Google')}
          </button>
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white border border-[#E5E2DC] rounded-xl p-10 text-center text-sm text-[#5C645C]">
          {t(lang, 'تاسو لا تراوسه کوم فرمایش نه دی ثبت کړی.', 'No orders placed yet. Add fruits to your basket to generate your first QR invoice.')}
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <OrderQrCard key={order.id} lang={lang} order={order} />
          ))}
        </div>
      )}
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* PDF & Excel Reports Hub                                                    */
/* -------------------------------------------------------------------------- */
export function ReportsView({
  lang,
  fruits,
  rates,
  farmers,
  orders,
}: {
  lang: Language;
  fruits: Fruit[];
  rates: MarketRate[];
  farmers: Farmer[];
  orders: Order[];
}) {
  return (
    <section className="space-y-6">
      <div className="border-b border-[#E5E2DC] pb-4">
        <h2 className="text-2xl font-display font-bold text-[#181C18]">
          {t(lang, 'د PDF او Excel راپورونه', 'PDF & Excel Reports')}
        </h2>
        <p className="text-sm text-[#5C645C] mt-1">
          {t(
            lang,
            'د موجودي سټاک، ورځني نرخونو، بزګرانو او انوائسونو بشپړ راپورونه ډاونلوډ کړئ.',
            'Generate downloadable audit-ready PDF summaries and multi-sheet Excel workbooks.'
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white border border-[#E5E2DC] rounded-xl p-6 flex flex-col justify-between gap-5">
          <div>
            <FileDown className="w-7 h-7 text-[#165A3E] mb-3" />
            <h3 className="font-semibold text-[#181C18]">
              {t(lang, 'د موجودي او ختمېدو PDF راپور', 'Inventory & Expiry PDF')}
            </h3>
            <p className="text-xs text-[#5C645C] mt-1.5 leading-relaxed">
              {t(
                lang,
                'ټولې میوې، سټاک اندازه، درجه او د ختمېدو نېټې په منظم PDF جدول کې.',
                'All fruit listings, retail/wholesale rates, grades, stock kg, and expiry status.'
              )}
            </p>
          </div>
          <button
            onClick={() => exportInventoryPdf(fruits)}
            className="w-full py-2.5 bg-[#165A3E] text-white text-xs font-semibold rounded-lg hover:bg-[#124831] cursor-pointer"
          >
            {t(lang, 'PDF ډاونلوډ کړئ', 'Download PDF')}
          </button>
        </div>

        <div className="bg-white border border-[#E5E2DC] rounded-xl p-6 flex flex-col justify-between gap-5">
          <div>
            <FileDown className="w-7 h-7 text-[#165A3E] mb-3" />
            <h3 className="font-semibold text-[#181C18]">
              {t(lang, 'د ورځني نرخونو PDF راپور', 'Daily Market Rates PDF')}
            </h3>
            <p className="text-xs text-[#5C645C] mt-1.5 leading-relaxed">
              {t(
                lang,
                'د پشین منډيي ورځني لږ تر لږه، زیات نه زیات او ننني نرخونه.',
                'Printable mandi price board showing min, max, modal rate, and daily change.'
              )}
            </p>
          </div>
          <button
            onClick={() => exportRatesPdf(rates)}
            className="w-full py-2.5 bg-[#165A3E] text-white text-xs font-semibold rounded-lg hover:bg-[#124831] cursor-pointer"
          >
            {t(lang, 'PDF ډاونلوډ کړئ', 'Download PDF')}
          </button>
        </div>

        <div className="bg-white border border-[#E5E2DC] rounded-xl p-6 flex flex-col justify-between gap-5">
          <div>
            <FileSpreadsheet className="w-7 h-7 text-[#165A3E] mb-3" />
            <h3 className="font-semibold text-[#181C18]">
              {t(lang, 'بشپړ Excel ورک‌بوک (.xlsx)', 'Complete Excel Workbook')}
            </h3>
            <p className="text-xs text-[#5C645C] mt-1.5 leading-relaxed">
              {t(
                lang,
                'په څلورو شیټونو کې: موجودي، ورځني نرخونه، بزګران او فرمایشونه.',
                'Four organized sheets: Inventory, DailyRates, Farmers, and Orders.'
              )}
            </p>
          </div>
          <button
            onClick={() => exportFullExcel(fruits, rates, farmers, orders)}
            className="w-full py-2.5 bg-[#181C18] text-white text-xs font-semibold rounded-lg hover:bg-black cursor-pointer"
          >
            {t(lang, 'Excel ډاونلوډ کړئ', 'Download Excel')}
          </button>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Anti-Fake Account & Fraud Guard View                                       */
/* -------------------------------------------------------------------------- */
export function TrustGuardView({
  lang,
  fruits,
  farmers,
  isAdmin,
  onToggleFarmerVerified,
  onToggleFruitFeatured,
}: {
  lang: Language;
  fruits: Fruit[];
  farmers: Farmer[];
  isAdmin: boolean;
  onToggleFarmerVerified: (farmer: Farmer) => Promise<void>;
  onToggleFruitFeatured: (fruit: Fruit) => Promise<void>;
}) {
  return (
    <section className="space-y-6">
      <div className="border-b border-[#E5E2DC] pb-4">
        <h2 className="text-2xl font-display font-bold text-[#181C18]">
          {t(lang, 'د جعلي حسابونو او دوکه بازۍ مخنیوی', 'Trust & Anti-Fraud Protection')}
        </h2>
        <p className="text-sm text-[#5C645C] mt-1">
          {t(
            lang,
            'د Google ایمیل تصدیق، د باغدارانو بیاکتنه، QR تصدیق شوي انوائسونه او د اعلانونو مدیریت.',
            'Email-verified accounts, orchard trust reviews, QR-verified invoices, and featured promotion governance.'
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
        <div className="bg-white border border-[#E5E2DC] rounded-xl p-5">
          <div className="text-xs text-[#5C645C]">{t(lang, 'تصدیق شوي بزګران', 'Verified Farmers')}</div>
          <div className="text-2xl font-mono font-semibold tabular-nums text-[#165A3E] mt-1">
            {farmers.filter((f) => f.verified).length} / {farmers.length}
          </div>
        </div>
        <div className="bg-white border border-[#E5E2DC] rounded-xl p-5">
          <div className="text-xs text-[#5C645C]">{t(lang, 'اعلان شوي محصولات (Featured)', 'Featured Listings')}</div>
          <div className="text-2xl font-mono font-semibold tabular-nums text-[#181C18] mt-1">
            {fruits.filter((f) => f.featured).length}
          </div>
        </div>
        <div className="bg-white border border-[#E5E2DC] rounded-xl p-5">
          <div className="text-xs text-[#5C645C]">{t(lang, 'د شکمن راپور نښې', 'Fraud Flags')}</div>
          <div className="text-2xl font-mono font-semibold tabular-nums text-[#A62C38] mt-1">
            {fruits.reduce((sum, f) => sum + (f.fraudFlagCount || 0), 0)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#E5E2DC] rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E5E2DC] font-semibold text-sm text-[#181C18]">
            {t(lang, 'د بزګرانو د حساب تصدیق', 'Farmer Verification Queue')}
          </div>
          <div className="divide-y divide-[#E5E2DC]">
            {farmers.map((fm) => (
              <div key={fm.id} className="p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-medium text-[#181C18]">
                    {lang === 'ps' ? fm.name : fm.nameEn}
                  </div>
                  <div className="text-xs text-[#5C645C]">
                    {fm.village} · Trust {fm.trustScore}%
                  </div>
                </div>
                {isAdmin ? (
                  <button
                    onClick={() => void onToggleFarmerVerified(fm)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer ${
                      fm.verified
                        ? 'bg-[#EDF5F1] text-[#165A3E] border border-[#C6DFD2]'
                        : 'bg-[#165A3E] text-white'
                    }`}
                  >
                    {fm.verified ? t(lang, 'تصدیق شوی', 'Verified') : t(lang, 'تصدیق کړئ', 'Approve')}
                  </button>
                ) : (
                  <span className={`text-xs font-medium ${fm.verified ? 'text-[#165A3E]' : 'text-[#A62C38]'}`}>
                    {fm.verified ? t(lang, 'تصدیق شوی', 'Verified') : t(lang, 'انتظار', 'Pending')}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-[#E5E2DC] rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E5E2DC] font-semibold text-sm text-[#181C18]">
            {t(lang, 'د اعلانونو لپاره ځانګړي محصولات (Featured)', 'Featured Product Promotions')}
          </div>
          <div className="divide-y divide-[#E5E2DC]">
            {fruits.map((f) => (
              <div key={f.id} className="p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-medium text-[#181C18]">
                    {lang === 'ps' ? f.name : f.nameEn}
                  </div>
                  <div className="text-xs text-[#5C645C]">
                    Flags: {f.fraudFlagCount || 0} · PKR {f.pricePerKg}
                  </div>
                </div>
                {isAdmin ? (
                  <button
                    onClick={() => void onToggleFruitFeatured(f)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer ${
                      f.featured
                        ? 'bg-[#181C18] text-white'
                        : 'border border-[#D8D4CC] text-[#181C18] hover:bg-[#F3F1EC]'
                    }`}
                  >
                    {f.featured ? t(lang, 'فعال اعلان', 'Featured') : t(lang, 'اعلان کړئ', 'Promote')}
                  </button>
                ) : (
                  <span className="text-xs text-[#5C645C]">
                    {f.featured ? t(lang, 'ځانګړی', 'Featured') : t(lang, 'عادي', 'Standard')}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Backup & Restore View                                                      */
/* -------------------------------------------------------------------------- */
export function BackupRestoreView({
  lang,
  fruits,
  farmers,
  rates,
  orders,
  complaints,
  isAdmin,
  onRestoreBackup,
}: {
  lang: Language;
  fruits: Fruit[];
  farmers: Farmer[];
  rates: MarketRate[];
  orders: Order[];
  complaints: Complaint[];
  isAdmin: boolean;
  onRestoreBackup: (parsed: {
    fruits?: Fruit[];
    farmers?: Farmer[];
    marketRates?: MarketRate[];
  }) => Promise<void>;
}) {
  const [status, setStatus] = useState('');
  const [restoring, setRestoring] = useState(false);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatus('');
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as {
        data?: { fruits?: Fruit[]; farmers?: Farmer[]; marketRates?: MarketRate[] };
      };
      if (!parsed.data) {
        setStatus(t(lang, 'د فایل بڼه ناسمه ده.', 'Invalid backup JSON structure.'));
        return;
      }
      if (!isAdmin) {
        setStatus(
          t(
            lang,
            'یوازې اډمین کولی شي ډیټابیس ته بیک اپ بحال کړي.',
            'Only the verified admin account can restore records into Firestore.'
          )
        );
        return;
      }
      setRestoring(true);
      await onRestoreBackup(parsed.data);
      setStatus(t(lang, 'بیک اپ په بریالیتوب سره Firestore ته بحال شو!', 'Backup restored successfully to Firestore!'));
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Restore failed.');
    } finally {
      setRestoring(false);
    }
  }

  return (
    <section className="space-y-6">
      <div className="border-b border-[#E5E2DC] pb-4">
        <h2 className="text-2xl font-display font-bold text-[#181C18]">
          {t(lang, 'د معلوماتو Backup او Restore', 'Data Backup & Restore')}
        </h2>
        <p className="text-sm text-[#5C645C] mt-1">
          {t(
            lang,
            'د ټولو میوو، بزګرانو، نرخونو، انوائسونو او شکایاتو محفوظه نسخه وساتئ یا یې بېرته بحال کړئ.',
            'Download complete JSON or Excel snapshots of your market database and safely restore anytime.'
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-[#E5E2DC] rounded-xl p-6 space-y-4">
          <Download className="w-7 h-7 text-[#165A3E]" />
          <h3 className="font-semibold text-[#181C18]">{t(lang, 'بشپړ Backup ډاونلوډ', 'Export Full Backup')}</h3>
          <p className="text-xs text-[#5C645C] leading-relaxed">
            {fruits.length} {t(lang, 'میوې', 'fruits')} · {farmers.length} {t(lang, 'بزګران', 'farmers')} · {rates.length} {t(lang, 'نرخونه', 'rates')} · {orders.length} {t(lang, 'فرمایشونه', 'orders')} · {complaints.length} {t(lang, 'شکایات', 'tickets')}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => downloadJsonBackup({ fruits, farmers, marketRates: rates, orders, complaints })}
              className="px-4 py-2.5 bg-[#165A3E] text-white text-xs font-semibold rounded-lg hover:bg-[#124831] cursor-pointer"
            >
              {t(lang, 'JSON Backup ډاونلوډ', 'Download JSON Backup')}
            </button>
            <button
              onClick={() => exportFullExcel(fruits, rates, farmers, orders)}
              className="px-4 py-2.5 border border-[#D8D4CC] text-[#181C18] text-xs font-semibold rounded-lg hover:bg-[#F3F1EC] cursor-pointer"
            >
              {t(lang, 'Excel نسخه', 'Excel Copy')}
            </button>
          </div>
        </div>

        <div className="bg-white border border-[#E5E2DC] rounded-xl p-6 space-y-4">
          <Upload className="w-7 h-7 text-[#165A3E]" />
          <h3 className="font-semibold text-[#181C18]">{t(lang, 'له Backup څخه بحالي (Restore)', 'Restore from JSON Backup')}</h3>
          <p className="text-xs text-[#5C645C] leading-relaxed">
            {t(
              lang,
              'مخکې خوندي شوی JSON فایل غوره کړئ ترڅو معلومات بېرته Firestore ته پورته شي.',
              'Select a previously exported Pishin Market JSON file to restore catalog, farmers, and rates.'
            )}
          </p>
          <label className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#181C18] text-white text-xs font-semibold rounded-lg hover:bg-black cursor-pointer">
            <Upload className="w-4 h-4" />
            <span>{restoring ? t(lang, 'بحالېږي...', 'Restoring...') : t(lang, 'JSON فایل انتخاب کړئ', 'Choose JSON File')}</span>
            <input type="file" accept="application/json" onChange={handleFileChange} className="sr-only" />
          </label>
          {status && (
            <div className="text-xs text-[#165A3E] font-medium flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>{status}</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Contact, Complaint & Fraud Ticket View                                     */
/* -------------------------------------------------------------------------- */
export function SupportView({
  lang,
  complaints,
  isSignedIn,
  isAdmin,
  defaultType,
  defaultTargetId,
  onRequestSignIn,
  onSubmitComplaint,
  onResolveComplaint,
}: {
  lang: Language;
  complaints: Complaint[];
  isSignedIn: boolean;
  isAdmin: boolean;
  defaultType: Complaint['type'];
  defaultTargetId: string;
  onRequestSignIn: () => void;
  onSubmitComplaint: (payload: {
    type: Complaint['type'];
    targetId: string;
    reporterPhone: string;
    subject: string;
    message: string;
  }) => Promise<void>;
  onResolveComplaint: (ticket: Complaint, status: Complaint['status']) => Promise<void>;
}) {
  const [type, setType] = useState<Complaint['type']>(defaultType);
  const [targetId, setTargetId] = useState(defaultTargetId);
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    setType(defaultType);
    setTargetId(defaultTargetId);
  }, [defaultType, defaultTargetId]);

  return (
    <section className="space-y-6">
      <div className="border-b border-[#E5E2DC] pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-[#181C18]">
            {t(lang, 'اړیکه، شکایات او د دوکه بازۍ راپور', 'Contact, Complaints & Fraud Reports')}
          </h2>
          <p className="text-sm text-[#5C645C] mt-1">
            {t(
              lang,
              'هره ستونزه، د کیفیت شکایت یا شکمن حساب مستقیم زموږ له ادارې سره شریک کړئ.',
              'Reach Pishin Fruit Market support directly or file a tracked ticket for quality, delivery, or fraud issues.'
            )}
          </p>
        </div>
        <a
          href={buildWhatsAppUrl(MARKET_WHATSAPP, 'Salam Pishin Fruit Market Support, I need assistance.')}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 border border-[#165A3E] text-[#165A3E] text-xs font-semibold rounded-lg hover:bg-[#EDF5F1] whitespace-nowrap"
        >
          <MessageCircle className="w-4 h-4" />
          {t(lang, 'عاجله WhatsApp اړیکه', 'Direct WhatsApp Support')}
        </a>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          className="bg-white border border-[#E5E2DC] rounded-xl p-6 space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!isSignedIn) {
              onRequestSignIn();
              return;
            }
            if (subject.trim().length < 2 || message.trim().length < 5) return;
            setSubmitting(true);
            await onSubmitComplaint({ type, targetId, reporterPhone: phone, subject, message });
            setSubject('');
            setMessage('');
            setDone(true);
            setSubmitting(false);
          }}
        >
          <h3 className="font-semibold text-[#181C18]">{t(lang, 'نوی شکایت / پیغام ثبت کړئ', 'Submit New Ticket')}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#384038] mb-1">
                {t(lang, 'ډول', 'Category')}
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as Complaint['type'])}
                className="w-full px-3 py-2 text-sm border border-[#D8D4CC] rounded-lg bg-white"
              >
                <option value="contact">{t(lang, 'عمومي اړیکه', 'General Contact')}</option>
                <option value="quality">{t(lang, 'د میوې کیفیت', 'Quality Issue')}</option>
                <option value="fraud">{t(lang, 'جعلي حساب / دوکه بازي', 'Fake Account / Fraud')}</option>
                <option value="delivery">{t(lang, 'د رسولو ځنډ', 'Late Delivery')}</option>
                <option value="price">{t(lang, 'د نرخ اختلاف', 'Price Dispute')}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#384038] mb-1">
                {t(lang, 'ستاسو موبایل / WhatsApp', 'Phone / WhatsApp')}
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0325-XXXXXXX"
                className="w-full px-3 py-2 text-sm border border-[#D8D4CC] rounded-lg"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#384038] mb-1">
              {t(lang, 'موضوع', 'Subject')}
            </label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#D8D4CC] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#384038] mb-1">
              {t(lang, 'تفصیل', 'Details')}
            </label>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#D8D4CC] rounded-lg"
            />
          </div>
          {done && (
            <div className="text-xs text-[#165A3E] font-medium">
              {t(lang, 'ستاسو ټیکټ په بریالیتوب سره ثبت شو!', 'Ticket saved to Firestore successfully!')}
            </div>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 bg-[#165A3E] text-white text-sm font-semibold rounded-lg hover:bg-[#124831] cursor-pointer"
          >
            {!isSignedIn
              ? t(lang, 'د ثبت لپاره Google ته ننوځئ', 'Sign in with Google to Submit')
              : submitting
              ? t(lang, 'استول کېږي...', 'Submitting...')
              : t(lang, 'پیغام واستوئ', 'Submit Ticket')}
          </button>
        </form>

        <div className="bg-white border border-[#E5E2DC] rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E5E2DC] font-semibold text-sm text-[#181C18]">
            {t(lang, 'ثبت شوي شکایات او ټیکټونه', 'Tracked Tickets')} ({complaints.length})
          </div>
          {complaints.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#5C645C]">
              {isSignedIn
                ? t(lang, 'تراوسه کوم شکایت نشته.', 'No tickets filed yet.')
                : t(lang, 'د خپلو شکایاتو کتلو لپاره Google ته ننوځئ.', 'Sign in with Google to view your tickets.')}
            </div>
          ) : (
            <div className="divide-y divide-[#E5E2DC]">
              {complaints.map((c) => (
                <div key={c.id} className="p-4 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-[#165A3E] font-semibold">{c.ticketNumber}</span>
                    <span className="uppercase font-mono text-[11px] text-[#5C645C]">
                      {c.type} · {c.status}
                    </span>
                  </div>
                  <div className="font-medium text-sm text-[#181C18]">{c.subject}</div>
                  <p className="text-xs text-[#5C645C]">{c.message}</p>
                  {isAdmin && c.status !== 'resolved' && (
                    <div className="pt-2 flex gap-2">
                      <button
                        onClick={() => void onResolveComplaint(c, 'investigating')}
                        className="px-2.5 py-1 text-xs border border-[#D8D4CC] rounded hover:bg-[#F3F1EC] cursor-pointer"
                      >
                        {t(lang, 'څېړنه', 'Investigate')}
                      </button>
                      <button
                        onClick={() => void onResolveComplaint(c, 'resolved')}
                        className="px-2.5 py-1 text-xs bg-[#165A3E] text-white rounded cursor-pointer"
                      >
                        {t(lang, 'حل شو', 'Resolve')}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Interactive Website Sitemap View                                           */
/* -------------------------------------------------------------------------- */
export function SitemapView({
  lang,
  onNavigate,
}: {
  lang: Language;
  onNavigate: (view: AppView) => void;
}) {
  return (
    <section className="space-y-6">
      <div className="border-b border-[#E5E2DC] pb-4">
        <h2 className="text-2xl font-display font-bold text-[#181C18]">
          {t(lang, '۳. د ویب‌سایټ د پاڼو نقشه', 'Website Sitemap & Architecture')}
        </h2>
        <p className="text-sm text-[#5C645C] mt-1">
          {t(
            lang,
            'د هرې پاڼې پر کارټ کلیک وکړئ ترڅو مستقیم هغې برخې ته ولاړ شئ.',
            'Complete map of all Pishin Fruit Market Online modules. Click any destination to open it.'
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {WORKSPACE_TABS.map((node, index) => (
          <button
            key={node.id}
            onClick={() => onNavigate(node.id as AppView)}
            className="text-start bg-white border border-[#E5E2DC] rounded-xl p-5 hover:border-[#165A3E] hover:-translate-y-0.5 transition-all cursor-pointer flex items-start justify-between gap-3"
          >
            <div>
              <div className="text-xs font-mono tabular-nums text-[#5C645C] mb-1">
                {String(index + 1).padStart(2, '0')}.
              </div>
              <div className="font-semibold text-[#181C18]">
                {lang === 'ps' ? node.ps : node.en}
              </div>
              <div className="text-xs text-[#5C645C] mt-0.5">
                {lang === 'ps' ? node.en : node.ps}
              </div>
            </div>
            <Map className="w-4 h-4 text-[#165A3E] shrink-0 mt-1" />
          </button>
        ))}
      </div>
    </section>
  );
}
