import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trash2, ShoppingBag, MessageCircle, QrCode, CheckCircle2 } from 'lucide-react';
import type { CartEntry, Language, Order } from '../types';
import { MARKET_WHATSAPP } from '../types';
import { buildWhatsAppUrl } from '../data/seedData';
import { t } from '../utils/i18n';
import { exportInvoicePdf } from '../utils/exports';

interface CartDrawerProps {
  open: boolean;
  lang: Language;
  items: CartEntry[];
  userName: string;
  isSignedIn: boolean;
  onClose: () => void;
  onUpdateQty: (fruitId: string, qtyKg: number) => void;
  onRemove: (fruitId: string) => void;
  onRequestSignIn: () => void;
  onPlaceOrder: (payload: {
    buyerName: string;
    buyerPhone: string;
    buyerAddress: string;
    paymentMethod: Order['paymentMethod'];
  }) => Promise<Order | null>;
}

export function CartDrawer({
  open,
  lang,
  items,
  userName,
  isSignedIn,
  onClose,
  onUpdateQty,
  onRemove,
  onRequestSignIn,
  onPlaceOrder,
}: CartDrawerProps) {
  const [buyerName, setBuyerName] = useState(userName || '');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [buyerAddress, setBuyerAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<Order['paymentMethod']>('cod');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const subtotal = items.reduce((sum, entry) => sum + entry.qtyKg * entry.fruit.pricePerKg, 0);
  const deliveryFee = subtotal === 0 || subtotal >= 3000 ? 0 : 250;
  const total = subtotal + deliveryFee;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!isSignedIn) {
      onRequestSignIn();
      return;
    }
    const cleanName = (buyerName || userName).trim();
    if (cleanName.length < 2 || buyerPhone.trim().length < 7 || buyerAddress.trim().length < 4) {
      setError(
        t(
          lang,
          'مهرباني وکړئ نوم، د موبایل نمبر او بشپړ ادرس ولیکئ.',
          'Please enter your name, valid phone number, and delivery address.'
        )
      );
      return;
    }
    setSubmitting(true);
    try {
      const order = await onPlaceOrder({
        buyerName: cleanName,
        buyerPhone: buyerPhone.trim(),
        buyerAddress: buyerAddress.trim(),
        paymentMethod,
      });
      if (order) {
        setConfirmedOrder(order);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Order failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/45 flex justify-end"
          onClick={onClose}
        >
          <motion.aside
            initial={{ x: lang === 'ps' ? '-100%' : '100%' }}
            animate={{ x: 0 }}
            exit={{ x: lang === 'ps' ? '-100%' : '100%' }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md h-full bg-white flex flex-col border-s border-[#E5E2DC] shadow-2xl"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E2DC]">
              <div className="flex items-center gap-2 font-semibold text-[#181C18]">
                <ShoppingBag className="w-4 h-4 text-[#165A3E]" />
                <span>{t(lang, 'ستاسو سبد (کارټ)', 'Your Fruit Basket')}</span>
              </div>
              <button
                onClick={() => {
                  setConfirmedOrder(null);
                  onClose();
                }}
                className="p-2 rounded-lg text-[#5C645C] hover:bg-[#F3F1EC] cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {confirmedOrder ? (
                <div className="space-y-5 text-center py-6">
                  <CheckCircle2 className="w-12 h-12 text-[#165A3E] mx-auto" />
                  <div>
                    <h3 className="text-lg font-bold text-[#181C18]">
                      {t(lang, 'ستاسو فرمایش ثبت شو!', 'Order Confirmed!')}
                    </h3>
                    <p className="text-sm text-[#5C645C] mt-1 font-mono tabular-nums">
                      {confirmedOrder.invoiceNumber}
                    </p>
                  </div>
                  <div className="bg-[#F8F7F4] border border-[#E5E2DC] rounded-lg p-4 text-start text-sm space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-[#5C645C]">{t(lang, 'پېرودونکی', 'Buyer')}</span>
                      <span className="font-medium">{confirmedOrder.buyerName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#5C645C]">{t(lang, 'مجموعه', 'Total')}</span>
                      <span className="font-mono tabular-nums font-semibold text-[#165A3E]">
                        PKR {confirmedOrder.total.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#5C645C]">{t(lang, 'تادیه', 'Payment')}</span>
                      <span className="uppercase font-mono text-xs">{confirmedOrder.paymentMethod}</span>
                    </div>
                  </div>
                  <div className="space-y-2.5">
                    <button
                      onClick={() => void exportInvoicePdf(confirmedOrder)}
                      className="w-full py-2.5 px-4 bg-[#165A3E] text-white text-sm font-semibold rounded-lg hover:bg-[#124831] flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <QrCode className="w-4 h-4" />
                      {t(lang, 'د QR انوائس PDF ډاونلوډ کړئ', 'Download QR Invoice PDF')}
                    </button>
                    <a
                      href={buildWhatsAppUrl(
                        MARKET_WHATSAPP,
                        `New Order Confirmed!\nInvoice: ${confirmedOrder.invoiceNumber}\nBuyer: ${confirmedOrder.buyerName}\nPhone: ${confirmedOrder.buyerPhone}\nAddress: ${confirmedOrder.buyerAddress}\nTotal: PKR ${confirmedOrder.total}\nVerify: ${confirmedOrder.qrPayload}`
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full py-2.5 px-4 border border-[#165A3E] text-[#165A3E] text-sm font-semibold rounded-lg hover:bg-[#EDF5F1] flex items-center justify-center gap-2"
                    >
                      <MessageCircle className="w-4 h-4" />
                      {t(lang, 'په WhatsApp خبرتیا ولیږئ', 'Send WhatsApp Alert')}
                    </a>
                  </div>
                </div>
              ) : items.length === 0 ? (
                <div className="text-center py-16 text-[#5C645C] text-sm">
                  {t(lang, 'ستاسو کارټ اوس تش دی. تازه میوې انتخاب کړئ.', 'Your basket is empty. Add fresh Pishin fruits to begin.')}
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="divide-y divide-[#E5E2DC]">
                    {items.map((entry) => (
                      <div key={entry.fruit.id} className="py-3.5 flex items-center gap-3">
                        <img
                          src={entry.fruit.imageUrl}
                          alt={entry.fruit.nameEn}
                          className="w-16 h-12 rounded-md object-cover bg-[#EAE6DE] shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-[#181C18] truncate">
                            {lang === 'ps' ? entry.fruit.name : entry.fruit.nameEn}
                          </div>
                          <div className="text-xs font-mono tabular-nums text-[#5C645C]">
                            PKR {entry.fruit.pricePerKg}/kg × {entry.qtyKg}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => onUpdateQty(entry.fruit.id, Math.max(1, entry.qtyKg - 1))}
                            className="w-7 h-7 border border-[#D8D4CC] rounded text-sm hover:bg-[#F3F1EC] cursor-pointer"
                          >
                            −
                          </button>
                          <span className="w-6 text-center text-xs font-mono tabular-nums">{entry.qtyKg}</span>
                          <button
                            onClick={() => onUpdateQty(entry.fruit.id, entry.qtyKg + 1)}
                            className="w-7 h-7 border border-[#D8D4CC] rounded text-sm hover:bg-[#F3F1EC] cursor-pointer"
                          >
                            +
                          </button>
                          <button
                            onClick={() => onRemove(entry.fruit.id)}
                            className="p-1.5 text-[#A62C38] hover:bg-[#FDF2F2] rounded cursor-pointer"
                            aria-label="Remove item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="bg-[#F8F7F4] rounded-lg p-4 space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-[#5C645C]">{t(lang, 'فرعي مجموعه', 'Subtotal')}</span>
                      <span className="font-mono tabular-nums">PKR {subtotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#5C645C]">
                        {t(lang, 'رسول (له ۳۰۰۰ پورته وړیا)', 'Delivery (Free above 3,000)')}
                      </span>
                      <span className="font-mono tabular-nums">
                        {deliveryFee === 0 ? t(lang, 'وړیا', 'Free') : `PKR ${deliveryFee}`}
                      </span>
                    </div>
                    <div className="flex justify-between font-semibold pt-2 border-t border-[#E5E2DC] text-[#181C18]">
                      <span>{t(lang, 'ټول مبلغ', 'Total')}</span>
                      <span className="font-mono tabular-nums text-[#165A3E]">PKR {total.toLocaleString()}</span>
                    </div>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-3">
                    <div>
                      <label className="block text-xs font-medium text-[#384038] mb-1">
                        {t(lang, 'ستاسو نوم', 'Full Name')}
                      </label>
                      <input
                        type="text"
                        value={buyerName}
                        onChange={(e) => setBuyerName(e.target.value)}
                        placeholder={userName || 'e.g. Ahmad Shah'}
                        className="w-full px-3 py-2 text-sm border border-[#D8D4CC] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#165A3E]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#384038] mb-1">
                        {t(lang, 'د WhatsApp / موبایل نمبر', 'Phone / WhatsApp Number')}
                      </label>
                      <input
                        type="tel"
                        value={buyerPhone}
                        onChange={(e) => setBuyerPhone(e.target.value)}
                        placeholder="0325-XXXXXXX"
                        className="w-full px-3 py-2 text-sm border border-[#D8D4CC] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#165A3E]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#384038] mb-1">
                        {t(lang, 'د رسولو پته (پشین / کوټه)', 'Delivery Address (Pishin / Quetta)')}
                      </label>
                      <textarea
                        rows={2}
                        value={buyerAddress}
                        onChange={(e) => setBuyerAddress(e.target.value)}
                        placeholder={t(lang, 'کلی، کوڅه یا بازار', 'Village, street, or bazaar')}
                        className="w-full px-3 py-2 text-sm border border-[#D8D4CC] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#165A3E]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#384038] mb-1">
                        {t(lang, 'د تادیې طریقه', 'Payment Method')}
                      </label>
                      <select
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value as Order['paymentMethod'])}
                        className="w-full px-3 py-2 text-sm border border-[#D8D4CC] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#165A3E]"
                      >
                        <option value="cod">{t(lang, 'د سپارلو پر وخت نغدي (COD)', 'Cash on Delivery (COD)')}</option>
                        <option value="easypaisa">EasyPaisa</option>
                        <option value="jazzcash">JazzCash</option>
                        <option value="bank">{t(lang, 'بانکي انتقال', 'Bank Transfer')}</option>
                      </select>
                    </div>

                    {error && (
                      <div className="p-2.5 rounded-lg bg-[#FDF2F2] text-[#A62C38] text-xs">
                        {error}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3 bg-[#165A3E] text-white text-sm font-semibold rounded-lg hover:bg-[#124831] disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      {!isSignedIn
                        ? t(lang, 'د فرمایش لپاره Google ته ننوځئ', 'Sign in with Google to Order')
                        : submitting
                        ? t(lang, 'ثبت کېږي...', 'Placing Order...')
                        : t(lang, 'فرمایش او QR انوائس جوړ کړئ', 'Place Order & Generate QR Invoice')}
                    </button>
                  </form>
                </div>
              )}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
