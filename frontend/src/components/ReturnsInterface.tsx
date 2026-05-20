import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Barcode, Plus, Minus, Trash2, RefreshCw, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAppDispatch, useAppSelector } from "../../Store/Hooks";
import { addToReturnCart, updateReturnQuantity, removeFromReturnCart, updateReturnPriceType, updateReturnCustomPrice, ReturnItem } from "../../Store/Sales/Salesslice";
// 1. استيراد الـ Thunk الجديد هنا من ملف الـ Thunks الخاص بك
import { submitReturnInvoice } from "../../Store/Sales/thunk/thunkGetSales";
import React from "react";

const ReturnsInterface = () => {
    const dispatch = useAppDispatch();
    const { toast } = useToast();

    // جلب الـ State الخاصة بالمرتجع من الريدوكس
    const returnCart = useAppSelector((state) => state.sales.returnCart || []) as ReturnItem[];
    const returnTotal = useAppSelector((state) => state.sales.returnTotal || 0);
    const products = useAppSelector((state) => state.products.products || []);

    const [barcode, setBarcode] = useState("");
    const [isProcessing, setIsProcessing] = useState(false);

    // التعامل مع إدخال الباركود للمرتجع
    const handleBarcodeSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const product = products.find(p => p.sku === barcode);

        if (product) {
            dispatch(addToReturnCart({
                productId: product._id,
                name: product.name,
                salePrice: product.salePrice,
                wholesalePrice: product.wholesalePrice,
                quantity: 1
            }));
            setBarcode("");
            toast({ title: "تم إضافة صنف للمرتجع", description: `${product.name} جاهز للإرجاع.` });
        } else {
            toast({ title: "خطأ", description: "المنتج غير مسجل بالسيستم", variant: "destructive" });
        }
    };

    // 2. تأكيد عملية المرتجع وحفظها في الـ Backend وتحديث المخزن
    const handleConfirmReturn = async () => {
        if (returnCart.length === 0) return;

        setIsProcessing(true);
        try {
            // تجهيز البيانات بالشكل المظبوط المتوقع في الـ Backend والـ Payload Type
            const payloadItems = returnCart.map(item => ({
                productId: item.productId,
                name: item.name,
                quantity: item.quantity,
                activePrice: item.activePrice
            }));

            // استدعاء الـ Thunk وانتظار النتيجة من السيرفر
            await dispatch(submitReturnInvoice({ items: payloadItems })).unwrap();

            toast({
                title: "تم إتمام المرتجع بنجاح",
                description: `تم إرجاع البضاعة للمخزن ورد مبلغ ${returnTotal.toLocaleString()} ج.م للزبون وتحديث التقارير.`,
            });

            // ملحوظة: الـ clearReturnCart() وتصفير الـ returnTotal بيحصلوا تلقائياً 
            // جوه الـ extraReducers في الـ Slice لما الـ Thunk يرجع بقيمة ناجحة (fulfilled).
        } catch (error: any) {
            toast({
                title: "خطأ في العملية",
                description: error || "حدث خطأ أثناء معالجة المرتجع بالخلفية",
                variant: "destructive"
            });
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="space-y-6 p-6 min-h-screen bg-[#0f172a] text-slate-100 font-sans" dir="rtl">
            {/* Header */}
            <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                <div>
                    <h1 className="text-2xl font-bold text-rose-400">إدارة المرتجعات الفورية</h1>
                    <p className="text-sm text-slate-400">إرجاع المنتجات وتحديث المخزون ودرج الكاشير تلقائياً</p>
                </div>
                <Badge className="bg-rose-500/10 text-rose-400 border border-rose-500/20 px-3 py-1 text-sm">
                    شاشة المرتجعات
                </Badge>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* حقل إدخال المرتجع بالباركود */}
                <div className="lg:col-span-2 space-y-6">
                    <Card className="bg-[#1e293b] border-slate-800 shadow-xl">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-slate-200 font-semibold text-lg">
                                <Barcode className="w-5 h-5 text-rose-400" />
                                اسحب باركود الصنف المرتجع
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleBarcodeSubmit} className="flex gap-3">
                                <Input
                                    value={barcode}
                                    onChange={(e) => setBarcode(e.target.value)}
                                    placeholder="اضرب بالاسكانر هنا لقراءة المنتج المراد إرجاعه..."
                                    className="flex-1 text-center font-mono text-lg bg-[#0f172a] border-slate-700 text-white placeholder-slate-500 focus:border-rose-500 focus:ring-rose-500"
                                    autoFocus
                                />
                                <Button type="submit" className="bg-rose-600 hover:bg-rose-700 text-white px-6">
                                    إرجاع الصنف
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </div>

                {/* سلة الأصناف المرتجعة المعروضة حالياً */}
                <div className="space-y-4">
                    <Card className="bg-[#1e293b] border-slate-800 shadow-2xl sticky top-6">
                        <CardHeader className="border-b border-slate-800 pb-3">
                            <CardTitle className="flex items-center gap-2 text-slate-200 font-semibold text-lg">
                                <RefreshCw className="w-5 h-5 text-rose-400" />
                                قائمة الأصناف المرتجعة
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 pt-4">
                            {returnCart.length === 0 ? (
                                <div className="text-center text-slate-500 py-12 flex flex-col items-center justify-center gap-2">
                                    <RefreshCw className="w-8 h-8 text-slate-600 stroke-1 animate-pulse" />
                                    <p className="text-sm">لم يتم اختيار أصناف مرتجعة بعد</p>
                                </div>
                            ) : (
                                <>
                                    <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
                                        {returnCart.map((item) => (
                                            <div key={item.productId} className="flex flex-col p-3 bg-[#0f172a] rounded-xl border border-slate-800 space-y-2">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex-1 min-w-0 ml-2">
                                                        <h4 className="font-bold text-white text-sm truncate">{item.name}</h4>

                                                        {/* سياسة البيع والتسعير التفاعلي للمرتجع */}
                                                        <div className="space-y-1.5 mt-1">
                                                            <select
                                                                value={item.priceType}
                                                                onChange={(e) => {
                                                                    const newType = e.target.value as "sale" | "wholesale" | "custom";
                                                                    dispatch(updateReturnPriceType({ productId: item.productId, priceType: newType }));
                                                                }}
                                                                className="w-full bg-[#1e293b] text-xs text-rose-300 rounded border border-slate-700 px-2 py-1 outline-none cursor-pointer focus:border-rose-500"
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
                                                                                dispatch(updateReturnCustomPrice({ productId: item.productId, customPrice: 0 }));
                                                                            } else if (!isNaN(customPrice) && customPrice >= 0) {
                                                                                dispatch(updateReturnCustomPrice({ productId: item.productId, customPrice }));
                                                                            }
                                                                        }}
                                                                        onBlur={(e) => {
                                                                            const value = parseFloat(e.target.value);
                                                                            if (!e.target.value.trim() || value === 0 || isNaN(value)) {
                                                                                dispatch(updateReturnPriceType({ productId: item.productId, priceType: "sale" }));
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
                                                    <p className={`font-bold text-sm ${item.priceType === "custom" ? "text-amber-400" : "text-rose-400"}`}>
                                                        {(item.activePrice * item.quantity).toLocaleString()} ج.م
                                                    </p>
                                                </div>

                                                {/* كمية المرتجع */}
                                                <div className="flex justify-between items-center pt-1 border-t border-slate-800/60">
                                                    <div className="flex items-center gap-1.5 bg-[#1e293b] p-1 rounded-lg border border-slate-700">
                                                        <button
                                                            type="button"
                                                            className="w-7 h-7 text-slate-400 hover:text-white hover:bg-slate-800 rounded flex items-center justify-center transition-colors"
                                                            onClick={() => dispatch(updateReturnQuantity({ productId: item.productId, quantity: item.quantity - 1 }))}
                                                        >
                                                            <Minus className="w-3 h-3" />
                                                        </button>
                                                        <span className="w-6 text-center text-sm font-bold text-white font-mono">{item.quantity}</span>
                                                        <button
                                                            type="button"
                                                            className="w-7 h-7 text-slate-400 hover:text-white hover:bg-slate-800 rounded flex items-center justify-center transition-colors"
                                                            onClick={() => dispatch(updateReturnQuantity({ productId: item.productId, quantity: item.quantity + 1 }))}
                                                        >
                                                            <Plus className="w-3 h-3" />
                                                        </button>
                                                    </div>

                                                    <Button
                                                        size="icon"
                                                        variant="ghost"
                                                        className="w-8 h-8 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10"
                                                        onClick={() => dispatch(removeFromReturnCart(item.productId))}
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    <Separator className="bg-slate-800" />

                                    {/* حساب الإجمالي المستحق للرد */}
                                    <div className="space-y-4">
                                        <div className="flex justify-between items-center pt-2">
                                            <span className="text-slate-400 text-sm font-medium">إجمالي المبلغ المراد رده:</span>
                                            <span className="text-2xl font-black text-rose-400 font-mono">{returnTotal.toLocaleString()} <span className="text-xs font-normal">ج.م</span></span>
                                        </div>

                                        <Button
                                            onClick={handleConfirmReturn}
                                            className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold transition-all shadow-lg"
                                            disabled={isProcessing || returnCart.length === 0}
                                        >
                                            {isProcessing ? <Loader2 className="w-4 h-4 ml-2 animate-spin" /> : null}
                                            تأكيد إرجاع البضاعة وصرف المبلغ
                                        </Button>
                                    </div>
                                </>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default ReturnsInterface;