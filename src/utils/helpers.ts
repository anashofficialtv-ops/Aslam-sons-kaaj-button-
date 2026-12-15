import { Booking, DeliveryType, Order, RateItem, ShopSettings, UdhariEntry } from '../types';

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `₹${safe.toLocaleString('en-IN')}`;
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getNext7Days(): { iso: string; dayLabel: string; dateNum: string; monthLabel: string; isToday: boolean }[] {
  const days = ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'];
  const months = ['जन', 'फ़र', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अग', 'सित', 'अक्टू', 'नव', 'दिस'];
  const result = [];
  const base = new Date();
  for (let i = 0; i < 7; i++) {
    const dt = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    result.push({
      iso: `${y}-${m}-${d}`,
      dayLabel: i === 0 ? 'आज' : i === 1 ? 'कल' : days[dt.getDay()],
      dateNum: String(dt.getDate()),
      monthLabel: months[dt.getMonth()],
      isToday: i === 0,
    });
  }
  return result;
}

export function formatHindiDate(iso: string): string {
  if (!iso) return '';
  const parts = iso.split('-').map(Number);
  if (parts.length !== 3) return iso;
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  const days = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];
  const months = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
  return `${dt.getDate()} ${months[dt.getMonth()]} (${days[dt.getDay()]})`;
}

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function minutesToTime(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatTime12h(hhmm: string): string {
  const [hRaw, mRaw] = hhmm.split(':').map(Number);
  const h = hRaw ?? 0;
  const m = mRaw ?? 0;
  const period = h < 12 ? 'सुबह' : h < 16 ? 'दोपहर' : 'शाम';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${period}`;
}

export function formatTimeCompact(hhmm: string): string {
  const [hRaw, mRaw] = hhmm.split(':').map(Number);
  const h = hRaw ?? 0;
  const m = mRaw ?? 0;
  const ampm = h < 12 ? 'AM' : 'PM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
}

export function generateTimeSlots(openTime: string, closeTime: string): string[] {
  const start = timeToMinutes(openTime || '08:00');
  const end = timeToMinutes(closeTime || '20:00');
  const slots: string[] = [];
  for (let mins = start; mins < end; mins += 10) {
    slots.push(minutesToTime(mins));
  }
  return slots;
}

export function getSlotsForRange(startTime: string, blockMinutes: number): string[] {
  const start = timeToMinutes(startTime);
  const count = Math.max(1, Math.ceil(blockMinutes / 10));
  const list: string[] = [];
  for (let i = 0; i < count; i++) {
    list.push(minutesToTime(start + i * 10));
  }
  return list;
}

export function parseRateList(raw: string): RateItem[] {
  return raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const idx = line.indexOf('|');
      if (idx === -1) return { name: line, rate: '' };
      return {
        name: line.slice(0, idx).trim(),
        rate: line.slice(idx + 1).trim(),
      };
    });
}

export function cleanPhone10(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

export function normalizeWhatsAppNumber(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function buildUpiLink(upiId: string, amount: number, note: string): string {
  const params = new URLSearchParams({
    pa: upiId.trim(),
    pn: 'Aslam Sons & Kaj Button Shop',
    am: String(Math.max(1, Math.round(amount))),
    cu: 'INR',
    tn: note,
  });
  return `upi://pay?${params.toString()}`;
}

export function getDeliveryLabel(
  deliveryType: DeliveryType | undefined,
  normalDays = 3,
  emergencyCharge = 20
): string {
  if (deliveryType === 'emergency') {
    return `इमरजेंसी / फ़ास्ट डिलीवरी (उसी दिन) — +${formatINR(emergencyCharge)}`;
  }
  if (deliveryType === 'normal') {
    return `सामान्य डिलीवरी (${normalDays} दिन में) — मुफ़्त`;
  }
  return 'दुकान से खुद लेंगे — मुफ़्त';
}

export function buildOrderWhatsAppUrl(order: Order, settings: ShopSettings): string {
  const waNum = normalizeWhatsAppNumber(settings.whatsappNumber || '919671513062');
  const itemsLines = order.items
    .map(
      (it, i) =>
        `${i + 1}. ${it.productName} (${it.variantLabel}) — ${it.quantity} ${it.unit} × ₹${it.price} = ₹${it.price * it.quantity}`
    )
    .join('\n');

  const payLabel = order.paymentMethod === 'online' ? 'ऑनलाइन UPI (जाँच बाक़ी)' : 'पैसे दुकान पर देंगे';
  const deliveryCharge = order.deliveryCharge ?? 0;
  const subtotal = order.subtotalAmount ?? order.totalAmount - deliveryCharge;
  const deliveryText = getDeliveryLabel(
    order.deliveryType,
    settings.normalDeliveryDays,
    settings.emergencyDeliveryCharge
  );

  const msg = [
    `*नया सामान ऑर्डर पर्ची — Aslam Sons & Kaj Button Shop*`,
    `दुकान पता: ${settings.address || 'हारून मार्केट, गांव मलाई, होडल रोड, अड्डा वाली मस्जिद के सामने'}`,
    `------------------------------`,
    `ग्राहक नाम: ${order.customerName}`,
    `टेलर/दुकान: ${order.tailorName}`,
    `मोबाइल: ${order.phone}`,
    `डिलीवरी: ${deliveryText}`,
    order.address ? `डिलीवरी पता: ${order.address}` : null,
    ``,
    `*चुना गया सामान:*`,
    itemsLines,
    ``,
    deliveryCharge > 0 ? `सामान का कुल: ${formatINR(subtotal)}` : null,
    deliveryCharge > 0 ? `फ़ास्ट डिलीवरी चार्ज: ${formatINR(deliveryCharge)}` : null,
    `*कुल देय रक़म: ${formatINR(order.totalAmount)}*`,
    `भुगतान तरीका: ${payLabel}`,
  ]
    .filter((line) => line !== null)
    .join('\n');

  return `https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`;
}

export function buildBookingWhatsAppUrl(booking: Booking, settings: ShopSettings): string {
  const waNum = normalizeWhatsAppNumber(settings.whatsappNumber || '919671513062');
  const payLabel = booking.paymentMethod === 'online' ? 'ऑनलाइन UPI (जाँच बाक़ी)' : 'पैसे दुकान पर देंगे';
  const modeDetail =
    booking.bookingMode === 'kaj'
      ? `${booking.kajCount} काज (लगभग ${booking.durationMinutes} मिनट)`
      : `${booking.durationMinutes} मिनट`;

  const msg = [
    `*नई काज-बटन बुकिंग — Aslam Sons & Kaj Button Shop*`,
    `नाम: ${booking.customerName}`,
    `टेलर/दुकान: ${booking.tailorName}`,
    `मोबाइल: ${booking.phone}`,
    `तारीख़: ${formatHindiDate(booking.dateISO)}`,
    `समय: ${formatTime12h(booking.startTime)}`,
    `काम / समय: ${modeDetail}`,
    `कुल रक़म: *${formatINR(booking.amount)}*`,
    `भुगतान: ${payLabel}`,
  ].join('\n');

  return `https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`;
}

export function buildReadyWhatsAppUrl(phone: string, customerName: string, kind: 'booking' | 'order'): string {
  const waNum = normalizeWhatsAppNumber(phone);
  const label = kind === 'booking' ? 'काज-बटन का काम' : 'सामान का ऑर्डर';
  const msg = `नमस्ते ${customerName} जी, आपका ${label} तैयार है। कृपया दुकान (Aslam Sons & Kaj Button Shop) से ले जाएँ। धन्यवाद!`;
  return `https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`;
}

export function buildReadySmsUrl(phone: string, customerName: string, kind: 'booking' | 'order'): string {
  const clean = cleanPhone10(phone);
  const label = kind === 'booking' ? 'काज-बटन का काम' : 'सामान का ऑर्डर';
  const msg = `नमस्ते ${customerName} जी, आपका ${label} तैयार है। कृपया Aslam Sons & Kaj Button Shop से ले जाएँ।`;
  return `sms:${clean}?body=${encodeURIComponent(msg)}`;
}

export interface UdhariCalc {
  principal: number;
  overdueDays: number;
  penalty: number;
  totalPaid: number;
  balance: number;
  isOverdue: boolean;
}

export function calculateUdhariDetails(
  entry: UdhariEntry,
  penaltyPerDay: number,
  graceDays: number
): UdhariCalc {
  const totalPaid = entry.payments.reduce((sum, p) => sum + p.amount, 0);
  const today = new Date();
  const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const [y, m, d] = entry.dueDateISO.split('-').map(Number);
  const dueDate = new Date(y, (m || 1) - 1, d || 1);

  const rawDiffDays = Math.floor((todayMidnight.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24));
  const rawRemainingBeforePenalty = Math.max(0, entry.principal - totalPaid);
  const overdueDays =
    rawRemainingBeforePenalty > 0 ? Math.max(0, rawDiffDays - Math.max(0, graceDays)) : 0;
  const penalty = overdueDays * Math.max(0, penaltyPerDay);
  const balance = Math.max(0, entry.principal + penalty - totalPaid);

  return {
    principal: entry.principal,
    overdueDays,
    penalty,
    totalPaid,
    balance,
    isOverdue: overdueDays > 0 && balance > 0,
  };
}

export function buildUdhariReminderWhatsAppUrl(
  entry: UdhariEntry,
  calc: UdhariCalc
): string {
  const waNum = normalizeWhatsAppNumber(entry.phone);
  const lines = [
    `नमस्ते ${entry.tailorName} जी (Aslam Sons & Kaj Button Shop, हारून मार्केट मलाई की तरफ़ से याद दिलाना):`,
    entry.note ? `काम / विवरण: ${entry.note}` : null,
    `कुल उधार: ${formatINR(calc.principal)}`,
    calc.penalty > 0 ? `देरी का जुर्माना (${calc.overdueDays} दिन): ${formatINR(calc.penalty)}` : null,
    calc.totalPaid > 0 ? `जमा राशि: ${formatINR(calc.totalPaid)}` : null,
    `*कुल बकाया राशि: ${formatINR(calc.balance)}*`,
    `लौटाने की तारीख़: ${formatHindiDate(entry.dueDateISO)}`,
    `संपर्क / WhatsApp: 9671513062`,
    `कृपया जल्द भुगतान कर दें। धन्यवाद!`,
  ]
    .filter(Boolean)
    .join('\n');

  return `https://wa.me/${waNum}?text=${encodeURIComponent(lines)}`;
}

/**
 * Compresses an uploaded image file to a lightweight JPEG data URL
 * so storage stays small and mobile loads remain instant.
 */
export function compressImageFile(file: File, maxDim = 640, quality = 0.72): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('फ़ोटो पढ़ने में समस्या आई'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('फ़ोटो लोड नहीं हो सकी'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('कैनवास उपलब्ध नहीं है'));
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
