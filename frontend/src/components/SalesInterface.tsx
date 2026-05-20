import { useState, useEffect, useRef } from "react";
import { useReactToPrint } from "react-to-print";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Search, Barcode, Plus, Minus, Trash2, Printer, Receipt, Loader2 } from "lucide-react";
import QRCode from "react-qr-code";
import BarcodeReact from "react-barcode";
import { useToast } from "@/hooks/use-toast";
import { useAppDispatch, useAppSelector } from "../../Store/Hooks";
import { fetchAllProducts } from "../../Store/product/Productsactions";
import { selectAllProducts, selectProductsLoading } from "../../Store/product/ProductsSelectors";
import { addToCart, removeFromCart, updateCartQuantity, updateCartItemPriceType, updateCartItemCustomPrice, clearCart, checkoutInvoice } from "../../Store/Sales";
import { selectCart, selectCartTotal } from "../../Store/Sales/Salesselectors";
import ThermalReceipt from "./ThermalReceipt";
import React from "react";


// ✅ Isolated quantity input — keeps its own local string state so the field
//    can go fully empty while the cashier is mid-typing, without Redux
//    re-rendering it back to the previous value.
const QuantityInput = ({
  quantity,
  onQuantityChange,
}: {
  quantity: number;
  onQuantityChange: (qty: number) => void;
}) => {
  const [display, setDisplay] = useState<string>(String(quantity));

  useEffect(() => {
    setDisplay(String(quantity));
  }, [quantity]);

  return (
    <div className="flex items-center gap-1 bg-[#1e293b] p-1 rounded-lg border border-slate-700">
      <button
        className="w-7 h-7 text-slate-400 hover:text-white hover:bg-slate-800 rounded flex items-center justify-center transition-colors"
        onClick={() => onQuantityChange(Math.max(1, quantity - 1))}
      >
        <Minus className="w-3 h-3" />
      </button>

      <input
        type="number"
        min="1"
        value={display}
        onFocus={(e) => e.target.select()}
        onChange={(e) => {
          setDisplay(e.target.value);
          const parsed = parseInt(e.target.value, 10);
          if (!isNaN(parsed) && parsed >= 1) {
            onQuantityChange(parsed);
          }
        }}
        onBlur={() => {
          const parsed = parseInt(display, 10);
          if (isNaN(parsed) || parsed < 1) {
            setDisplay("1");
            onQuantityChange(1);
          } else {
            setDisplay(String(parsed));
          }
        }}
        className="w-10 h-7 text-center bg-transparent text-sm font-bold text-white font-mono border-none outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
      />

      <button
        className="w-7 h-7 text-slate-400 hover:text-white hover:bg-slate-800 rounded flex items-center justify-center transition-colors"
        onClick={() => onQuantityChange(quantity + 1)}
      >
        <Plus className="w-3 h-3" />
      </button>
    </div>
  );
};

const SalesInterface = () => {
  const dispatch = useAppDispatch();

  // Redux state
  const products = useAppSelector(selectAllProducts);
  const productsLoading = useAppSelector(selectProductsLoading);
  const cart = useAppSelector(selectCart);
  const cartTotal = useAppSelector(selectCartTotal);

  // Local state
  const [barcode, setBarcode] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const { toast } = useToast();

  // مرجع (Ref) للمكون المراد طباعته حرارياً
  const printComponentRef = useRef<HTMLDivElement>(null);

  // دالة تشغيل الطباعة المدعومة من react-to-print
  const handlePrint = useReactToPrint({
    contentRef: printComponentRef,
    documentTitle: `فاتورة_مبيعات_${new Date().toLocaleDateString()}`,
  });

  // Fetch products on mount
  useEffect(() => {
    dispatch(fetchAllProducts());
  }, [dispatch]);

  const handleAddToCart = (product: any) => {
    if (product.stock === 0) {
      toast({
        title: "نفد المخزون",
        description: `المنتج ${product.name} غير متوفر حالياً بالمخزن`,
        variant: "destructive"
      });
      return;
    }

    dispatch(addToCart({
      productId: product._id,
      name: product.name,
      quantity: 1,
      salePrice: product.salePrice,
      wholesalePrice: product.wholesalePrice
    }));

    toast({
      title: "تم إضافة المنتج",
      description: `تم إضافة ${product.name} إلى السلة`,
    });
  };

  const handleBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const product = products.find(p => p.sku === barcode);
    if (product) {
      handleAddToCart(product);
      setBarcode("");
    } else {
      toast({
        title: "المنتج غير موجود",
        description: "لم يتم العثور على منتج بهذا الباركود في المتجر",
        variant: "destructive"
      });
    }
  };

  const handleCheckout = async () => {
    if (cart.length === 0) {
      toast({
        title: "السلة فارغة",
        description: "يرجى إضافة منتجات إلى السلة أولاً",
        variant: "destructive"
      });
      return;
    }

    setIsCheckingOut(true);
    try {
      const backendItems = cart.map((item: any) => ({
        productId: item.productId,
        name: item.name,
        quantity: item.quantity,
        salePrice: item.activePrice,
        wholesalePrice: item.wholesalePrice,
        priceType: item.priceType
      }));

      await dispatch(checkoutInvoice({
        items: backendItems,
        paymentMethod: "cash"
      })).unwrap();

      toast({
        title: "تمت عملية البيع بنجاح",
        description: `المبلغ: ${cartTotal.toLocaleString()} ج.م`,
      });

      dispatch(clearCart());
    } catch (error: any) {
      toast({
        title: "خطأ في العملية",
        description: error || "فشل إتمام العملية",
        variant: "destructive"
      });
    } finally {
      setIsCheckingOut(false);
    }
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.sku?.includes(searchTerm)
  );

  return (
    <div className="space-y-6 p-6 min-h-screen bg-[#0f172a] text-slate-100 font-sans" dir="rtl">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-white">نظام نقطة البيع</h1>
          <p className="text-sm text-slate-400">إدارة ذكية للمبيعات والمخزون المتكامل</p>
        </div>
        <Badge className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1 text-sm">
          {productsLoading ? "جاري التحميل..." : "متصل بالمخزن"}
        </Badge>
      </div>

      {/* Main Sales Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Products Section */}
        <div className="lg:col-span-2 space-y-6">
          {/* Barcode Scanner */}
          <Card className="bg-[#1e293b] border-slate-800 shadow-xl">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-slate-200 font-semibold text-lg">
                <Barcode className="w-5 h-5 text-indigo-400" />
                قارئ الباركود
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleBarcodeSubmit} className="flex gap-3">
                <Input
                  value={barcode}
                  onChange={(e) => setBarcode(e.target.value)}
                  placeholder="اضرب بالاسكانر أو اكتب الباركود يدوياً..."
                  className="flex-1 text-center font-mono text-lg bg-[#0f172a] border-slate-700 text-white placeholder-slate-500 focus:border-indigo-500 focus:ring-indigo-500"
                  autoFocus
                  disabled={productsLoading || isCheckingOut}
                />
                <Button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-6 transition-all"
                  disabled={productsLoading || isCheckingOut}
                >
                  إضافة
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Products Grid */}
          <Card className="bg-[#1e293b] border-slate-800 shadow-xl">
            <CardHeader className="space-y-3">
              <CardTitle className="flex items-center gap-2 text-slate-200 font-semibold text-lg">
                <Search className="w-5 h-5 text-indigo-400" />
                المنتجات المتاحة بالمتجر
              </CardTitle>
              <Input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="ابحث باسم المنتج أو رقم الباركود..."
                className="bg-[#0f172a] border-slate-700 text-slate-200 placeholder-slate-500 focus:border-indigo-500"
                disabled={productsLoading}
              />
            </CardHeader>
            <CardContent>
              {productsLoading && products.length === 0 ? (
                <div className="flex items-center justify-center py-12 gap-2">
                  <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
                  <p className="text-slate-400">جاري تحميل المنتجات...</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 gap-4">
                  {filteredProducts.map((product) => (
                    <Card
                      key={product._id}
                      className={`cursor-pointer transition-all duration-200 border-slate-800 bg-[#0f172a]/80 hover:bg-[#0f172a] hover:border-slate-600 shadow-md ${product.stock === 0 ? "opacity-50 cursor-not-allowed border-rose-950" : ""
                        }`}
                      onClick={() => product.stock > 0 && handleAddToCart(product)}
                    >
                      <CardContent className="p-4 flex flex-col justify-between h-full">
                        <div className="mb-3">
                          <h3 className="font-bold text-white text-base mb-1">{product.name}</h3>
                          <p className="text-xs text-slate-500 font-mono">BC: {product.sku || "N/A"}</p>
                        </div>
                        <div className="flex justify-between items-center mt-2">
                          <span className="text-lg font-black text-indigo-400">{product.salePrice.toLocaleString()} ج.م</span>

                          {product.stock === 0 ? (
                            <Badge className="bg-rose-500/10 text-rose-400 border border-rose-500/20 text-xs">
                              نفد
                            </Badge>
                          ) : product.stock === 1 ? (
                            <Badge className="bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs animate-pulse">
                              وشك النفاذ: قطعة واحدة!
                            </Badge>
                          ) : (
                            <Badge className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs">
                              متوفر: {product.stock}
                            </Badge>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Cart Section */}
        <div className="space-y-4">
          <Card className="bg-[#1e293b] border-slate-800 shadow-2xl sticky top-6">
            <CardHeader className="border-b border-slate-800 pb-3">
              <CardTitle className="flex items-center gap-2 text-slate-200 font-semibold text-lg">
                <Receipt className="w-5 h-5 text-emerald-400" />
                سلة المشتريات الفورية
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              {cart.length === 0 ? (
                <div className="text-center text-slate-500 py-12 flex flex-col items-center justify-center gap-2">
                  <Receipt className="w-8 h-8 text-slate-600 stroke-1" />
                  <p className="text-sm">السلة فارغة حالياً</p>
                </div>
              ) : (
                <>
                  <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
                    {cart.map((item: any) => (
                      <div key={item.productId} className="flex flex-col p-3 bg-[#0f172a] rounded-xl border border-slate-800 space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex-1 min-w-0 ml-2">
                            <h4 className="font-bold text-white text-sm truncate">{item.name}</h4>

                            {/* سياسة البيع والتسعير التفاعلي */}
                            <div className="space-y-1.5 mt-1">
                              <select
                                value={item.priceType}
                                onChange={(e) => {
                                  const newType = e.target.value as "sale" | "wholesale" | "custom";
                                  dispatch(updateCartItemPriceType({ productId: item.productId, priceType: newType }));
                                }}
                                className="w-full bg-[#1e293b] text-xs text-indigo-300 rounded border border-slate-700 px-2 py-1 outline-none cursor-pointer focus:border-indigo-500"
                              >
                                <option value="sale">قطاعي ({item.salePrice} ج.م)</option>
                                <option value="wholesale">جملة ({item.wholesalePrice} ج.م)</option>
                                <option value="custom">سعر مخصص </option>
                              </select>

                              {/* حقل إدخال السعر المخصص الذكي */}
                              {item.priceType === "custom" && (
                                <div className="flex items-center gap-2">
                                  <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={item.activePrice === 0 ? "" : item.activePrice}
                                    onChange={(e) => {
                                      const value = e.target.value.trim();
                                      const customPrice = parseFloat(value);

                                      if (value === "") {
                                        dispatch(updateCartItemCustomPrice({ productId: item.productId, customPrice: 0 }));
                                      } else if (!isNaN(customPrice) && customPrice >= 0) {
                                        dispatch(updateCartItemCustomPrice({ productId: item.productId, customPrice }));
                                      }
                                    }}
                                    onBlur={(e) => {
                                      const value = parseFloat(e.target.value);
                                      if (!e.target.value.trim() || value === 0 || isNaN(value)) {
                                        dispatch(updateCartItemPriceType({ productId: item.productId, priceType: "sale" }));
                                      }
                                    }}
                                    placeholder="أدخل السعر"
                                    className="flex-1 h-7 bg-[#0f172a] border border-amber-600 text-amber-300 text-xs px-2 outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 text-left font-mono"
                                  />
                                  <span className="text-xs font-mono text-amber-400">ج.م</span>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* عرض الحساب الإجمالي الفرعي للصنف */}
                          <p className={`font-bold text-sm ${item.priceType === "custom" ? "text-amber-400" : "text-indigo-400"}`}>
                            {(item.activePrice * item.quantity).toLocaleString()} ج.م
                          </p>
                        </div>

                        <div className="flex justify-between items-center pt-1 border-t border-slate-800/60">

                          {/* quantity control — uses local display state so the field can go fully empty while typing */}
                          <QuantityInput
                            quantity={item.quantity}
                            onQuantityChange={(qty) =>
                              dispatch(updateCartQuantity({ productId: item.productId, quantity: qty }))
                            }
                          />

                          <Button
                            size="icon"
                            variant="ghost"
                            className="w-8 h-8 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10"
                            onClick={() => dispatch(removeFromCart(item.productId))}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <Separator className="bg-slate-800" />

                  <div className="space-y-4">
                    <div className="flex justify-between items-center pt-2">
                      <span className="text-slate-400 text-sm font-medium">إجمالي الحساب:</span>
                      <span className="text-2xl font-black text-emerald-400 font-mono">{cartTotal.toLocaleString()} <span className="text-xs font-normal">ج.م</span></span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2">
                      <Button
                        variant="outline"
                        onClick={() => handlePrint()}
                        className="border-slate-700 bg-transparent text-slate-300 hover:bg-slate-800 hover:text-white transition-all font-medium"
                        disabled={isCheckingOut || cart.length === 0}
                      >
                        <Printer className="w-4 h-4 ml-2" />
                        طباعة إيصال
                      </Button>
                      <Button
                        onClick={handleCheckout}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition-all shadow-lg shadow-emerald-900/20"
                        disabled={isCheckingOut || cart.length === 0}
                      >
                        {isCheckingOut ? <Loader2 className="w-4 h-4 ml-2 animate-spin" /> : null}
                        إتمام العملية
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* الجزء المخفي المخصص لإرسال المحتوى إلى الطابعة الحرارية مباشرة */}
      <div className="hidden">
        <ThermalReceipt ref={printComponentRef} cart={cart} total={cartTotal} />
      </div>
    </div>
  );
};

export default SalesInterface;