import React, { useRef, useState } from "react";
import { useReactToPrint } from "react-to-print";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Product } from "../../Store/product/thunk/thunkGetProducts";
import { Printer, Barcode, QrCode, X } from "lucide-react";
import QRCode from "react-qr-code";
import BarcodeReact from "react-barcode";

interface ProductLabelModalProps {
    product: Product;
}

const ProductLabelModal: React.FC<ProductLabelModalProps> = ({ product }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [labelMode, setLabelMode] = useState<"qrcode" | "barcode">("qrcode");
    const printRef = useRef<HTMLDivElement>(null);

    const handlePrint = useReactToPrint({
        content: () => printRef.current,
        documentTitle: `label-${product.sku || product._id}`,
    });

    const labelValue = product.sku || product._id;

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button
                    size="sm"
                    variant="outline"
                    className="border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white h-8"
                >
                    <Barcode className="w-3 h-3 ml-1" />
                    طباعة الملصق
                </Button>
            </DialogTrigger>

            <DialogContent className="max-w-xl bg-[#1e293b] border-slate-800 text-slate-100" dir="rtl">
                <DialogHeader>
                    <div className="flex items-center justify-between gap-3">
                        <DialogTitle className="text-white font-bold text-lg">طباعة ملصق المنتج</DialogTitle>
                        <Button
                            type="button"
                            variant="ghost"
                            className="w-9 h-9 p-0 text-slate-400 hover:text-white hover:bg-slate-800"
                            onClick={() => setIsOpen(false)}
                        >
                            <X className="w-4 h-4" />
                        </Button>
                    </div>
                    <DialogDescription className="sr-only">نافذة طباعة ملصقات المنتجات باستخدام QR أو باركود</DialogDescription>
                </DialogHeader>

                <div className="space-y-4 pt-2">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <p className="text-sm text-slate-400">اختر نوع الملصق</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <Button
                                size="sm"
                                variant={labelMode === "qrcode" ? "secondary" : "outline"}
                                className={labelMode === "qrcode" ? "bg-indigo-600 hover:bg-indigo-700 text-white" : "text-slate-300 border-slate-700"}
                                onClick={() => setLabelMode("qrcode")}
                            >
                                <QrCode className="w-3.5 h-3.5 ml-1" />
                                QR
                            </Button>
                            <Button
                                size="sm"
                                variant={labelMode === "barcode" ? "secondary" : "outline"}
                                className={labelMode === "barcode" ? "bg-rose-600 hover:bg-rose-700 text-white" : "text-slate-300 border-slate-700"}
                                onClick={() => setLabelMode("barcode")}
                            >
                                <Barcode className="w-3.5 h-3.5 ml-1" />
                                باركود
                            </Button>
                        </div>
                    </div>

                    <div className="rounded-3xl border border-slate-800 bg-[#0f172a] p-4 shadow-inner shadow-slate-950/50">
                        <div className="mx-auto w-full max-w-[220px] rounded-3xl bg-white p-4 text-slate-950 shadow-xl print:bg-white print:text-black">
                            <div className="flex flex-col gap-2 text-center">
                                <div className="text-xs uppercase tracking-[0.22em] text-slate-500">ملصق المنتج</div>
                                <div className="text-base font-black text-slate-900 leading-tight">{product.name}</div>
                                <div className="text-xs text-slate-500">SKU / باركود</div>
                                <div className="font-mono text-[12px] text-slate-700 break-words">{labelValue}</div>
                            </div>

                            {/* <div className="mt-4 flex items-center justify-between rounded-2xl bg-slate-100 p-3">
                                <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500">السعر</div>
                                <div className="text-xl font-black text-rose-500">{product.salePrice.toLocaleString()} ج.م</div>
                            </div> */}

                            <div className="mt-4 flex justify-center py-3 w-full overflow-hidden px-3">
                                {labelMode === "qrcode" ? (
                                    <div className="bg-white p-2 rounded-xl">
                                        <QRCode value={labelValue} size={120} bgColor="#ffffff" fgColor="#111827" />
                                    </div>
                                ) : (
                                    <div className="flex justify-center items-center w-full overflow-hidden bg-white p-2 rounded-xl">
                                        <BarcodeReact
                                            value={labelValue}
                                            format="CODE128"
                                            lineColor="#111827"
                                            width={1.2}
                                            height={40}
                                            displayValue={false}
                                        />
                                    </div>
                                )}
                            </div>

                            <div className="mt-2 text-center text-[10px] uppercase tracking-[0.2em] text-slate-400">
                                طباعة مباشرة للملصق
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <Button
                            className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-bold"
                            onClick={handlePrint}
                        >
                            <Printer className="w-4 h-4 ml-2" />
                            أمر طباعة الملصق
                        </Button>
                        <Button
                            variant="outline"
                            className="border-slate-700 hover:bg-slate-800 text-slate-300 w-full sm:w-auto"
                            onClick={() => setIsOpen(false)}
                        >
                            إغلاق
                        </Button>
                    </div>
                </div>

                <div className="hidden">
                    <div ref={printRef} className="p-4 bg-white text-black" style={{ width: "76mm" }}>
                        <div className="flex flex-col gap-3 text-center">
                            <div className="text-xs uppercase tracking-[0.2em] text-slate-600">ملصق منتج</div>
                            <div className="text-lg font-black text-slate-900">{product.name}</div>
                            <div className="text-[12px] text-slate-700">{labelValue}</div>
                            {/* <div className="text-xl font-black text-rose-500">{product.salePrice.toLocaleString()} ج.م</div> */}
                            <div className="mx-auto flex justify-center items-center w-full overflow-hidden bg-white p-2 rounded-xl">
                                {labelMode === "qrcode" ? (
                                    <QRCode value={labelValue} size={120} bgColor="#ffffff" fgColor="#111827" />
                                ) : (
                                    <BarcodeReact
                                        value={labelValue}
                                        format="CODE128"
                                        lineColor="#111827"
                                        width={1.2}
                                        height={40}
                                        displayValue={false}
                                    />
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default ProductLabelModal;
