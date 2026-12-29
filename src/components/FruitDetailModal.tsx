import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  MessageCircle,
  Scale,
  ShoppingBag,
  ShieldCheck,
  AlertTriangle,
  MapPin,
  Calendar,
  ThermometerSnowflake,
  Flag,
} from 'lucide-react';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { Fruit, Language } from '../types';
import { buildWhatsAppUrl, daysUntil } from '../data/seedData';
import { t } from '../utils/i18n';
import { generateQrDataUrl } from '../utils/exports';

interface FruitDetailModalProps {
  fruit: Fruit | null;
  lang: Language;
  isCompared: boolean;
  onClose: () => void;
  onAddToCart: (fruit: Fruit, qtyKg: number) => void;
  onToggleCompare: (fruitId: string) => void;
  onFlagFraud: (fruit: Fruit) => void;
  farmerWhatsApp: string;
}

export function FruitDetailModal({
  fruit,
  lang,
  isCompared,
  onClose,
  onAddToCart,
  onToggleCompare,
  onFlagFraud,
  farmerWhatsApp,
}: FruitDetailModalProps) {
  const [qtyKg, setQtyKg] = useState(2);
  const [qrUrl, setQrUrl] = useState('');

  useEffect(() => {
    setQtyKg(2);
    if (!fruit) return;
    const payload = `PFM|PRODUCT|${fruit.id}|${fruit.nameEn}|GRADE:${fruit.grade}|PKR:${fruit.pricePerKg}|VERIFIED:${fruit.verified}`;
    void generateQrDataUrl(payload).then(setQrUrl);
  }, [fruit]);

  return (
    <AnimatePresence>
      {fruit && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-[#FFFFFF] rounded-xl border border-[#E5E2DC] shadow-2xl"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E2DC] sticky top-0 bg-white z-10">
              <div className="flex items-center gap-2 text-xs text-[#5C645C]">
                <span>{fruit.village}</span>
                <span aria-hidden="true">·</span>
                <span>{t(lang, `درجه ${fruit.grade}`, `Grade ${fruit.grade}`)}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-[#165A3E] font-medium">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {fruit.verified
                    ? t(lang, 'تصدیق شوی باغ', 'Verified Orchard')
                    : t(lang, 'د تایید په حال کې', 'Verification Pending')}
                </span>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-lg text-[#5C645C] hover:text-[#181C18] hover:bg-[#F3F1EC] transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 items-stretch">
              <div className="p-6 bg-[#F8F7F4] flex flex-col gap-5">
                <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#EAE6DE]">
                  <img
                    src={fruit.imageUrl}
                    alt={lang === 'ps' ? fruit.name : fruit.nameEn}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-[#181C18] mb-3">
                    {t(lang, 'غذایي معلومات (په ۱۰۰ ګرامه کې)', 'Nutritional Profile (per 100g)')}
                  </h4>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                    {[
                      { label: t(lang, 'کالوري', 'Calories'), val: `${fruit.nutrition.calories}` },
                      { label: t(lang, 'ویټامین C', 'Vitamin C'), val: fruit.nutrition.vitaminC },
                      { label: t(lang, 'فایبر', 'Fiber'), val: fruit.nutrition.fiber },
                      { label: t(lang, 'شکره', 'Sugar'), val: fruit.nutrition.sugar },
                      { label: t(lang, 'پوټاشیم', 'Potassium'), val: fruit.nutrition.potassium },
                    ].map((stat) => (
                      <div key={stat.label} className="bg-white border border-[#E5E2DC] rounded-lg p-2.5">
                        <div className="text-[11px] text-[#5C645C]">{stat.label}</div>
                        <div className="text-sm font-semibold font-mono tabular-nums text-[#181C18] mt-0.5">
                          {stat.val}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white border border-[#E5E2DC] rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-[#181C18]">
                      {t(lang, 'د نرخونو تاریخچه (روپۍ / کیلو)', 'Price History (PKR / kg)')}
                    </span>
                    <span className="text-[11px] text-[#5C645C] font-mono tabular-nums">
                      {fruit.priceHistory.length} pts
                    </span>
                  </div>
                  <div className="h-32 w-full" dir="ltr">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={fruit.priceHistory}>
                        <defs>
                          <linearGradient id="fruitPriceFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#165A3E" stopOpacity={0.22} />
                            <stop offset="95%" stopColor="#165A3E" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={(v) => String(v).slice(5)} />
                        <YAxis tick={{ fontSize: 10 }} width={36} />
                        <Tooltip />
                        <Area
                          type="monotone"
                          dataKey="price"
                          stroke="#165A3E"
                          strokeWidth={2}
                          fill="url(#fruitPriceFill)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="p-6 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div>
                    <div className="text-xs text-[#5C645C] mb-1">
                      {fruit.variety} · {fruit.farmerName}
                    </div>
                    <h2 className="text-2xl font-display font-bold text-[#181C18]">
                      {lang === 'ps' ? fruit.name : fruit.nameEn}
                    </h2>
                    <div className="text-sm text-[#5C645C] mt-0.5">
                      {lang === 'ps' ? fruit.nameEn : fruit.name}
                    </div>
                  </div>

                  <div className="flex items-baseline gap-4 pb-4 border-b border-[#E5E2DC]">
                    <div className="text-3xl font-mono font-semibold tabular-nums text-[#165A3E]">
                      PKR {fruit.pricePerKg.toLocaleString()}
                      <span className="text-sm font-sans font-normal text-[#5C645C]"> / {fruit.unit}</span>
                    </div>
                    <div className="text-xs text-[#5C645C] font-mono tabular-nums">
                      {t(lang, 'جمله نرخ:', 'Wholesale:')} PKR {fruit.wholesalePrice.toLocaleString()}
                    </div>
                  </div>

                  <p className="text-sm leading-relaxed text-[#384038]">
                    {lang === 'ps' ? fruit.description : fruit.descriptionEn}
                  </p>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="flex items-start gap-2 text-[#384038]">
                      <MapPin className="w-4 h-4 text-[#165A3E] shrink-0 mt-0.5" />
                      <div>
                        <div className="font-medium text-[#181C18]">{t(lang, 'سیمه', 'Origin Valley')}</div>
                        <div>{fruit.village}</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-2 text-[#384038]">
                      <Calendar className="w-4 h-4 text-[#165A3E] shrink-0 mt-0.5" />
                      <div>
                        <div className="font-medium text-[#181C18]">
                          {t(lang, 'د ختمېدو نېټه', 'Expiry Countdown')}
                        </div>
                        <div className={daysUntil(fruit.expiryDate) <= 5 ? 'text-[#A62C38] font-medium' : ''}>
                          {fruit.expiryDate} ({daysUntil(fruit.expiryDate)} {t(lang, 'ورځې', 'days')})
                        </div>
                      </div>
                    </div>
                    <div className="flex items-start gap-2 text-[#384038] col-span-2">
                      <ThermometerSnowflake className="w-4 h-4 text-[#165A3E] shrink-0 mt-0.5" />
                      <div>
                        <div className="font-medium text-[#181C18]">{t(lang, 'د ساتنې لارښوونه', 'Storage Guide')}</div>
                        <div>{lang === 'ps' ? fruit.storageTips : fruit.storageTipsEn}</div>
                      </div>
                    </div>
                  </div>

                  {(daysUntil(fruit.expiryDate) <= 5 || fruit.stockKg <= fruit.lowStockThreshold) && (
                    <div className="flex items-center gap-2 p-3 rounded-lg bg-[#FDF2F2] text-[#8E222D] text-xs font-medium border border-[#F3D0D4]">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>
                        {daysUntil(fruit.expiryDate) <= 5
                          ? t(lang, `پاملرنه: دا میوه په ${daysUntil(fruit.expiryDate)} ورځو کې تازه خوړل پکار دي.`, `Alert: Freshness window closes in ${daysUntil(fruit.expiryDate)} days.`)
                          : t(lang, `کم سټاک: یوازې ${fruit.stockKg} کیلو پاتې دي.`, `Low Stock: Only ${fruit.stockKg} kg remaining.`)}
                      </span>
                    </div>
                  )}

                  {qrUrl && (
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-[#F8F7F4] border border-[#E5E2DC]">
                      <img src={qrUrl} alt="Product verification QR" className="w-16 h-16 rounded border border-[#E5E2DC] bg-white p-1" />
                      <div className="text-xs text-[#5C645C]">
                        <div className="font-semibold text-[#181C18]">
                          {t(lang, 'د محصول QR تصدیق کوډ', 'QR Authenticity Passport')}
                        </div>
                        <div className="mt-0.5">
                          {t(lang, 'د انوائس او باغ اصالت تصدیق لپاره سکن کړئ.', 'Scan to verify orchard origin, grade, and freshness.')}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-3 pt-4 border-t border-[#E5E2DC]">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-[#181C18]">{t(lang, 'مقدار (کیلو)', 'Quantity (kg)')}</span>
                    <div className="flex items-center border border-[#D8D4CC] rounded-lg overflow-hidden">
                      <button
                        onClick={() => setQtyKg((q) => Math.max(1, q - 1))}
                        className="px-3 py-1.5 text-sm hover:bg-[#F3F1EC] cursor-pointer"
                      >
                        −
                      </button>
                      <span className="px-4 py-1.5 text-sm font-mono tabular-nums font-medium">{qtyKg} kg</span>
                      <button
                        onClick={() => setQtyKg((q) => Math.min(Math.max(1, fruit.stockKg), q + 1))}
                        className="px-3 py-1.5 text-sm hover:bg-[#F3F1EC] cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      onAddToCart(fruit, qtyKg);
                      onClose();
                    }}
                    className="w-full py-3 px-4 bg-[#165A3E] text-white text-sm font-semibold rounded-lg hover:bg-[#124831] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>
                      {t(lang, 'کارټ ته اضافه کړئ', 'Add to Cart')} · PKR {(qtyKg * fruit.pricePerKg).toLocaleString()}
                    </span>
                  </button>

                  <div className="grid grid-cols-3 gap-2">
                    <a
                      href={buildWhatsAppUrl(
                        farmerWhatsApp,
                        `Salam! I want to order ${qtyKg}kg of ${fruit.nameEn} (${fruit.name}) from Pishin Fruit Market Online at PKR ${fruit.pricePerKg}/kg. Total: PKR ${qtyKg * fruit.pricePerKg}.`
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="py-2.5 px-3 border border-[#165A3E] text-[#165A3E] text-xs font-medium rounded-lg hover:bg-[#EDF5F1] transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      WhatsApp
                    </a>
                    <button
                      onClick={() => onToggleCompare(fruit.id)}
                      className={`py-2.5 px-3 border text-xs font-medium rounded-lg transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                        isCompared
                          ? 'bg-[#181C18] text-white border-[#181C18]'
                          : 'border-[#D8D4CC] text-[#181C18] hover:bg-[#F3F1EC]'
                      }`}
                    >
                      <Scale className="w-3.5 h-3.5" />
                      {isCompared ? t(lang, 'اضافه شو', 'Compared') : t(lang, 'پرتله', 'Compare')}
                    </button>
                    <button
                      onClick={() => onFlagFraud(fruit)}
                      className="py-2.5 px-3 border border-[#E5E2DC] text-[#A62C38] text-xs font-medium rounded-lg hover:bg-[#FDF2F2] transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <Flag className="w-3.5 h-3.5" />
                      {t(lang, 'راپور', 'Report')}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
