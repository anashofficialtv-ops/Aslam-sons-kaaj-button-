import React, { useState } from 'react';
import { Plus, Pencil, Trash2, Upload, X, Check } from 'lucide-react';
import { AppRoute, Product, ProductVariant, QualityLevel } from '../../types';
import { ShopStore } from '../../store/useShopStore';
import { ProductMedia } from '../../components/ButtonLogo';
import { compressImageFile, formatINR } from '../../utils/helpers';
import { AdminSubNav } from './AdminSubNav';
import { SmartNumberInput } from '../../components/SmartNumberInput';
import { SpeakButton } from '../../components/SpeakButton';

interface AdminStockPageProps {
  store: ShopStore;
  route: AppRoute;
  navigate: (route: AppRoute) => void;
  showToast: (msg: string) => void;
}

const UNITS = ['पीस', 'मीटर', 'दर्जन', 'किलो', 'रोल', 'पैकेट', 'डिब्बा'];
const QUALITIES: QualityLevel[] = ['बढ़िया', 'मध्यम', 'सस्ता'];

function createEmptyVariant(): ProductVariant {
  return {
    id: `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
    label: 'टाइप 1',
    price: 0,
    unit: 'पीस',
    stockText: 'उपलब्ध',
    quality: 'मध्यम',
    inStock: true,
  };
}

export function AdminStockPage({ store, route, navigate, showToast }: AdminStockPageProps) {
  const { products, saveProduct, deleteProduct } = store;

  const [editing, setEditing] = useState<Product | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const openNewProduct = () => {
    setEditing({
      id: `prod-${Date.now().toString(36)}`,
      name: '',
      image: '',
      fallbackIcon: 'button',
      variants: [createEmptyVariant()],
    });
  };

  const openEditProduct = (prod: Product) => {
    setEditing({
      ...prod,
      variants: prod.variants.map((v) => ({ ...v })),
    });
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    setUploadingPhoto(true);
    try {
      const compressed = await compressImageFile(file, 640, 0.72);
      setEditing({ ...editing, image: compressed });
      showToast('फ़ोटो छोटी करके जोड़ दी गई');
    } catch {
      showToast('फ़ोटो प्रोसेस करने में समस्या आई');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const updateVariantField = <K extends keyof ProductVariant>(
    variantId: string,
    key: K,
    value: ProductVariant[K]
  ) => {
    if (!editing) return;
    setEditing({
      ...editing,
      variants: editing.variants.map((v) =>
        v.id === variantId ? { ...v, [key]: value } : v
      ),
    });
  };

  const addVariantRow = () => {
    if (!editing) return;
    const nextNum = editing.variants.length + 1;
    setEditing({
      ...editing,
      variants: [
        ...editing.variants,
        { ...createEmptyVariant(), label: `टाइप ${nextNum}` },
      ],
    });
  };

  const removeVariantRow = (variantId: string) => {
    if (!editing || editing.variants.length <= 1) return;
    setEditing({
      ...editing,
      variants: editing.variants.filter((v) => v.id !== variantId),
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.name.trim()) {
      showToast('कृपया सामान का नाम लिखें।');
      return;
    }
    const cleanVariants = editing.variants.map((v, idx) => ({
      ...v,
      label: v.label.trim() || `टाइप ${idx + 1}`,
      price: Math.max(0, Number(v.price) || 0),
    }));
    saveProduct({ ...editing, name: editing.name.trim(), variants: cleanVariants });
    setEditing(null);
    showToast('सामान सहेजा गया!');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div>
            <h1 className="text-2xl font-bold text-[#0B1F3A] dark:text-white">स्टॉक / सामान</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              नया सामान जोड़ें, फ़ोटो लगाएँ, रेट की लाइनें बदलें या स्टॉक अपडेट करें
            </p>
          </div>
          <SpeakButton
            id="admin-stock-header-voice"
            text="यह स्टॉक और सामान का रेट बदलने वाला सेक्शन है। किसी भी सामान पर बदलें दबाकर आप उसका रेट, क्वालिटी और स्टॉक बदल सकते हैं। रेट वाले बॉक्स में शून्य सिर्फ़ हल्का दिखेगा और क्लिक करते ही आप बिना रुकावट नया रेट लिख सकते हैं।"
          />
        </div>
        <button
          type="button"
          onClick={openNewProduct}
          className="min-h-[48px] px-4 py-2.5 rounded-xl bg-[#0B1F3A] dark:bg-[#C99A2E] text-white dark:text-[#061326] text-sm font-bold inline-flex items-center justify-center gap-2 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4 pointer-events-none" />
          <span>नया सामान जोड़ें</span>
        </button>
      </div>

      <AdminSubNav
        route={route}
        navigate={navigate}
        onLogout={() => {
          store.logoutAdmin();
          showToast('दुकानदार लॉगआउट हो गया');
          navigate('/');
        }}
      />

      {/* Product Editor Modal/Panel */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-[2px]" onClick={() => setEditing(null)} />
          <form
            onSubmit={handleSave}
            className="relative z-10 w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-700 shadow-2xl"
          >
            <div className="sticky top-0 bg-[#0B1F3A] text-white px-5 py-4 flex items-center justify-between border-b border-[#C99A2E]/40">
              <h2 className="text-base font-bold">
                {products.some((p) => p.id === editing.id) ? 'सामान बदलें' : 'नया सामान जोड़ें'}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-5">
              {/* Name & Photo */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    सामान का नाम *
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.name}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    placeholder="जैसे: बेल्ट रोल, चैन, हुक"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    सामान की फ़ोटो (अपने आप छोटी/कंप्रेस होगी)
                  </label>
                  <div className="flex items-center gap-2">
                    <label className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl border border-dashed border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-[#081426] text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer hover:border-[#C99A2E]">
                      <Upload className="w-4 h-4 text-[#C99A2E]" />
                      <span>{uploadingPhoto ? 'कंप्रेस हो रही है...' : 'फ़ोटो चुनें'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                    </label>
                    {editing.image && (
                      <button
                        type="button"
                        onClick={() => setEditing({ ...editing, image: '' })}
                        className="min-h-[44px] px-3 rounded-xl border border-red-300 text-red-600 text-xs font-semibold"
                      >
                        हटाएँ
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {editing.image && (
                <div className="w-36 h-28 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700">
                  <img src={editing.image} alt="प्रीव्यू" className="w-full h-full object-cover" />
                </div>
              )}

              {/* Variants */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold">रेट की लाइनें ({editing.variants.length})</h3>
                    <SpeakButton
                      id="admin-stock-rates-voice"
                      text="रेट वाले बॉक्स पर क्लिक करके सीधा नया रेट डालें। शून्य अपने आप हट जाएगा और बैकस्पेस से बॉक्स पूरा खाली हो जाएगा।"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={addVariantRow}
                    className="min-h-[44px] px-3 py-1.5 rounded-xl bg-[#0B1F3A]/10 dark:bg-[#C99A2E]/20 text-[#0B1F3A] dark:text-[#E8C25B] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 pointer-events-none" />
                    <span>नई लाइन जोड़ें</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {editing.variants.map((v, idx) => (
                    <div
                      key={v.id}
                      className="rounded-xl bg-slate-50 dark:bg-[#081426] border border-slate-200 dark:border-slate-800 p-3.5 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#9A6F10] dark:text-[#E8C25B]">
                          लाइन #{idx + 1}
                        </span>
                        {editing.variants.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeVariantRow(v.id)}
                            className="text-xs font-semibold text-red-600 dark:text-red-400 hover:underline"
                          >
                            लाइन हटाएँ
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                        <div className="col-span-2 sm:col-span-1">
                          <label className="block text-[11px] text-slate-500 mb-0.5">लाइन का नाम</label>
                          <input
                            type="text"
                            value={v.label}
                            onChange={(e) => updateVariantField(v.id, 'label', e.target.value)}
                            placeholder="टाइप 1"
                            className="w-full min-h-[40px] px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-700 text-xs"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] text-slate-500 mb-0.5">
                            रेट (₹, खाली = बाद में)
                          </label>
                          <SmartNumberInput
                            value={v.price}
                            onChange={(next) => updateVariantField(v.id, 'price', next)}
                            min={0}
                            emptyFallback={0}
                            placeholder="0"
                            ariaLabel={`लाइन ${idx + 1} का रेट`}
                            className="w-full min-h-[44px] px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-700 text-xs font-bold tabular-nums"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] text-slate-500 mb-0.5">इकाई</label>
                          <select
                            value={v.unit}
                            onChange={(e) => updateVariantField(v.id, 'unit', e.target.value)}
                            className="w-full min-h-[40px] px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-700 text-xs"
                          >
                            {UNITS.map((u) => (
                              <option key={u} value={u}>
                                {u}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] text-slate-500 mb-0.5">कितना है (स्टॉक)</label>
                          <input
                            type="text"
                            value={v.stockText}
                            onChange={(e) => updateVariantField(v.id, 'stockText', e.target.value)}
                            placeholder="जैसे: 50 मीटर"
                            className="w-full min-h-[40px] px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-700 text-xs"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] text-slate-500 mb-0.5">क्वालिटी</label>
                          <select
                            value={v.quality}
                            onChange={(e) =>
                              updateVariantField(v.id, 'quality', e.target.value as QualityLevel)
                            }
                            className="w-full min-h-[40px] px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-700 text-xs"
                          >
                            {QUALITIES.map((q) => (
                              <option key={q} value={q}>
                                {q}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="flex items-end">
                          <label className="w-full min-h-[40px] px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-700 flex items-center gap-2 text-xs font-semibold cursor-pointer">
                            <input
                              type="checkbox"
                              checked={v.inStock}
                              onChange={(e) => updateVariantField(v.id, 'inStock', e.target.checked)}
                              className="w-4 h-4 accent-[#0B1F3A]"
                            />
                            <span>{v.inStock ? 'स्टॉक में है' : 'स्टॉक में नहीं'}</span>
                          </label>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold"
                >
                  रद्द करें
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-[#0B1F3A] dark:bg-[#C99A2E] text-white dark:text-[#061326] text-sm font-bold inline-flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>सहेजें</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Product Cards List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {products.map((prod) => (
          <article
            key={prod.id}
            className="rounded-2xl bg-white dark:bg-[#0D1D34] border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col"
          >
            <ProductMedia product={prod} className="w-full h-36" />
            <div className="p-4 flex-1 flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <h2 className="text-base font-bold">{prod.name}</h2>
                <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {prod.variants.map((v) => (
                    <div key={v.id} className="py-1.5 flex items-center justify-between gap-2">
                      <span className="truncate text-slate-600 dark:text-slate-300">
                        {v.label} ({v.quality}) · {v.stockText}
                      </span>
                      <span
                        className={`font-bold tabular-nums shrink-0 ${
                          !v.inStock
                            ? 'text-red-600 dark:text-red-400'
                            : v.price > 0
                            ? 'text-[#9A6F10] dark:text-[#E8C25B]'
                            : 'text-slate-400'
                        }`}
                      >
                        {!v.inStock ? 'ख़त्म' : v.price > 0 ? `${formatINR(v.price)}/${v.unit}` : 'रेट खाली'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => openEditProduct(prod)}
                  className="flex-1 min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#081426] border border-slate-200 dark:border-slate-700 text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:border-[#C99A2E]"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>बदलें</span>
                </button>

                {confirmDeleteId === prod.id ? (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        deleteProduct(prod.id);
                        setConfirmDeleteId(null);
                        showToast('सामान हटा दिया गया');
                      }}
                      className="min-h-[40px] px-2.5 rounded-xl bg-red-600 text-white text-xs font-bold"
                    >
                      हटाएँ
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="min-h-[40px] px-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs"
                    >
                      नहीं
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(prod.id)}
                    aria-label="सामान हटाएँ"
                    className="min-h-[40px] min-w-[40px] rounded-xl border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 flex items-center justify-center hover:bg-red-50 dark:hover:bg-red-950/30"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
