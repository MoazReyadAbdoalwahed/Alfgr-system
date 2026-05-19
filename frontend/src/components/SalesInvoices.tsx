import React, { useState, useRef, useEffect, forwardRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useReactToPrint } from "react-to-print";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHeader, TableHead, TableRow } from "@/components/ui/table";
import { Receipt, FileText, Calendar, User, Printer, Loader2 } from "lucide-react";

// استيراد الـ Thunks والـ Selectors الحقيقية من الملفات الخاصة بك
import { fetchAllSalesInvoices } from "../../Store/Sales/thunk/thunkGetSales";
import { selectAllSalesInvoices, selectSalesLoading } from "../../Store/Sales/Salesselectors";
import type { SalesInvoice, SaleItem } from "../../Store/Sales/thunk/thunkGetSales";
import type { AppDispatch } from "../../Store/Store"

const SalesInvoices = () => {
  const dispatch = useDispatch<AppDispatch>();

  // جلب البيانات الحقيقية من الـ Redux Store باستخدام الـ Selectors المرفقة
  const invoices = useSelector(selectAllSalesInvoices);
  const isLoading = useSelector(selectSalesLoading);

  const [selectedInvoice, setSelectedInvoice] = useState<SalesInvoice | null>(null);
  const [isInvoiceDialogOpen, setIsInvoiceDialogOpen] = useState(false);

  // عمل Fetch للفواتير من السيرفر عند تحميل الصفحة
  useEffect(() => {
    dispatch(fetchAllSalesInvoices());
  }, [dispatch]);

  // مرجع (Ref) للمكون المراد طباعته
  const componentRef = useRef<HTMLDivElement>(null);

  // دالة تشغيل الطباعة المدعومة من react-to-print
  const handlePrint = useReactToPrint({
    contentRef: componentRef,
    documentTitle: selectedInvoice ? `فاتورة-${selectedInvoice.invoiceNumber}` : "فاتورة",
  });

  // دالة مساعدة لتنسيق التاريخ والوقت القادم من الباكيند (createdAt)
  const formatDateTime = (isoString: string) => {
    if (!isoString) return { date: "", time: "" };
    const d = new Date(isoString);
    return {
      date: d.toLocaleDateString("en-US"),
      time: d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false })
    };
  };

  return (
    <div className="space-y-6 text-slate-100" dir="rtl">
      {/* الهيدر العلوي لملخص الفواتير */}
      <Card className="bg-[#1e293b] border-slate-800 shadow-lg">
        <CardHeader className="py-4 flex flex-row items-center justify-between space-y-0 flex-wrap gap-4">
          <div className="space-y-1">
            <CardTitle className="flex items-center gap-2 text-white text-lg font-bold">
              <FileText className="w-5 h-5 text-indigo-400" />
              سجل فواتير المبيعات
            </CardTitle>
            <p className="text-xs text-slate-400">مراجعة وطباعة فواتير الخزينة الحالية</p>
          </div>
          <Badge className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-mono font-bold px-3 py-1 text-sm">
            إجمالي المحصلة: {invoices.length} فاتورة
          </Badge>
        </CardHeader>
      </Card>

      {/* عرض قائمة العمليات الفواتير الأخيرة */}
      <Card className="bg-[#1e293b] border-slate-800 shadow-md">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-slate-200 text-sm font-bold">
            <Receipt className="w-4 h-4 text-slate-400" />
            العمليات الأخيرة المكتملة
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-16 text-slate-400 space-y-2">
              <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
              <p className="text-sm">جاري جلب الفواتير من السيرفر...</p>
            </div>
          ) : invoices.length === 0 ? (
            <div className="text-center py-16 text-slate-500">
              <Receipt className="w-12 h-12 mx-auto mb-4 text-slate-600 stroke-1" />
              <p className="text-sm">لا توجد فواتير مبيعات مسجلة في الوردية الحالية</p>
              <p className="text-xs text-slate-500 mt-1">تظهر البيانات هنا مباشرة بعد تأكيد الدفع في الكاشير</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {invoices.map((invoice) => {
                const { date, time } = formatDateTime(invoice.createdAt);
                const totalItems = invoice.items.reduce((acc, item) => acc + item.quantity, 0);

                return (
                  <Card
                    key={invoice._id}
                    className="bg-[#0f172a] border-slate-800 hover:border-slate-700 transition-all duration-200 cursor-pointer shadow-sm group"
                    onClick={() => {
                      setSelectedInvoice(invoice);
                      setIsInvoiceDialogOpen(true);
                    }}
                  >
                    <CardContent className="p-4 flex flex-col justify-between h-full space-y-4">
                      <div className="flex justify-between items-start gap-2">
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge
                              variant="outline"
                              className="text-indigo-400 border-indigo-500/20 bg-indigo-500/5 font-mono text-xs"
                            >
                              {invoice.invoiceNumber}
                            </Badge>
                            <span className="text-xs text-slate-400 font-medium">
                              {totalItems} قطع مباعة
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400 pt-1">
                            <div className="flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-slate-500" />
                              {date} • {time}
                            </div>
                            <div className="flex items-center gap-1">
                              <User className="w-3.5 h-3.5 text-slate-500" />
                              كاشير: معاذ رياض
                            </div>
                          </div>
                        </div>

                        <div className="text-left min-w-[100px]">
                          <div className="text-base font-black text-emerald-400 font-mono">
                            {invoice.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })} ج.م
                          </div>
                          <span className="text-[10px] text-indigo-400 underline opacity-0 group-hover:opacity-100 transition-opacity block mt-1">
                            عرض الفاتورة ←
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* نافذة تفاصيل الفاتورة (Modal) */}
      <Dialog open={isInvoiceDialogOpen} onOpenChange={setIsInvoiceDialogOpen}>
        <DialogContent
          className="max-w-3xl bg-[#1e293b] border-slate-800 text-slate-100 max-h-[90vh] overflow-y-auto"
          dir="rtl"
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-white font-bold text-lg border-b border-slate-800 pb-3">
              <Receipt className="w-5 h-5 text-indigo-400" />
              تفاصيل إيصال الدفع الرقمي
            </DialogTitle>
            <DialogDescription className="sr-only">
              نافذة منبثقة تعرض تفاصيل الفواير الرقمية المكتملة وإمكانية طباعتها حرارياً.
            </DialogDescription>
          </DialogHeader>

          {selectedInvoice && (
            <div className="space-y-6 pt-2">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-[#0f172a] border border-slate-800/60 rounded-xl font-sans">
                <div>
                  <span className="text-[11px] text-slate-500 block mb-0.5">رقم الفاتورة</span>
                  <p className="font-mono font-bold text-xs text-slate-200">{selectedInvoice.invoiceNumber}</p>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 block mb-0.5">تاريخ المعاملة</span>
                  <p className="font-bold text-xs text-slate-200">{formatDateTime(selectedInvoice.createdAt).date}</p>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 block mb-0.5">توقيت القيد</span>
                  <p className="font-mono text-xs text-slate-200">{formatDateTime(selectedInvoice.createdAt).time}</p>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 block mb-0.5">المسؤول القائم</span>
                  <p className="font-bold text-xs text-slate-200">معاذ رياض</p>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-300 mb-3">بيان السلع والأسعار</h3>
                <div className="border border-slate-800 rounded-xl overflow-hidden bg-[#0f172a]">
                  <Table dir="rtl">
                    <TableHeader className="bg-slate-900/50 border-b border-slate-800">
                      <TableRow className="border-b border-slate-800 hover:bg-transparent">
                        <TableHead className="text-right text-slate-400 text-xs font-bold">اسم السلعة</TableHead>
                        <TableHead className="text-center text-slate-400 text-xs font-bold w-28">السعر المفرد</TableHead>
                        <TableHead className="text-center text-slate-400 text-xs font-bold w-20">الكمية</TableHead>
                        <TableHead className="text-left text-slate-400 text-xs font-bold w-28">الإجمالي الفرعي</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedInvoice.items.map((item: SaleItem, index) => (
                        <TableRow
                          key={item.productId || index}
                          className="border-b border-slate-800/40 hover:bg-slate-800/20 transition-colors"
                        >
                          <TableCell className="font-medium text-xs text-white">{item.name}</TableCell>
                          <TableCell className="text-center font-mono text-xs text-slate-300">
                            {item.salePrice.toFixed(2)} ج.م
                          </TableCell>
                          <TableCell className="text-center font-mono text-xs text-indigo-400 font-bold">
                            {item.quantity}
                          </TableCell>
                          <TableCell className="text-left font-mono text-xs text-slate-200 font-semibold">
                            {item.totalItemPrice.toFixed(2)} ج.م
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>

              <div className="border-t border-slate-800 pt-4">
                <div className="flex justify-between items-center bg-[#0f172a] p-4 rounded-xl border border-slate-800">
                  <span className="text-sm font-bold text-slate-300">المبلغ الإجمالي الصافي:</span>
                  <span className="text-xl font-black text-emerald-400 font-mono">
                    {selectedInvoice.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })} ج.م
                  </span>
                </div>
              </div>

              <div className="flex gap-2 pt-2 flex-wrap sm:flex-nowrap">
                <Button
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md transition-colors"
                  onClick={() => handlePrint()}
                >
                  <Printer className="w-4 h-4 ml-2" />
                  أمر طباعة الإيصال الفوري (Thermal)
                </Button>
                <Button
                  variant="outline"
                  className="border-slate-700 hover:bg-slate-800 text-slate-300 w-full sm:w-auto"
                  onClick={() => setIsInvoiceDialogOpen(false)}
                >
                  إغلاق النافذة
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* المكون المخفي المخصص للطباعة الحرارية فقط */}
      <div className="hidden">
        <ThermalReceipt ref={componentRef} invoice={selectedInvoice} formatDateTime={formatDateTime} />
      </div>
    </div>
  );
};

// هنا تم إصلاح الخلل باستدعاء الـ forwardRef المباشر لضمان عدم حدوث خطأ React is not defined
interface ThermalReceiptProps {
  invoice: SalesInvoice | null;
  formatDateTime: (isoString: string) => { date: string; time: string };
}

const ThermalReceipt = forwardRef<HTMLDivElement, ThermalReceiptProps>(({ invoice, formatDateTime }, ref) => {
  if (!invoice) return null;

  const phone = "01093000465";
  const shopName = "معرض الفجر للادوات المنزلية";
  const { date, time } = formatDateTime(invoice.createdAt);

  return (
    <div
      ref={ref}
      dir="rtl"
      className="p-4 bg-white text-black text-xs font-mono max-w-[80mm] mx-auto leading-relaxed"
      style={{ fontFamily: "Tahoma, Arial, sans-serif" }}
    >
      <style>{`
        @media print {
          body { margin: 0; padding: 0; background: #fff; color: #000; }
          @page { margin: 0; size: auto; }
        }
      `}</style>

      <div className="text-center border-b border-dashed border-black pb-2 mb-2">
        <div className="text-base font-bold mb-0.5">{shopName}</div>
        <div className="text-[11px]">تليفون: {phone}</div>
      </div>

      <div className="space-y-0.5 text-[11px] mb-2 border-b border-dashed border-black pb-2">
        <div className="flex justify-between">
          <span>رقم الفاتورة:</span>
          <span className="font-bold">{invoice.invoiceNumber}</span>
        </div>
        <div className="flex justify-between">
          <span>التاريخ والوقت:</span>
          <span>{date} • {time}</span>
        </div>
        <div className="flex justify-between">
          <span>المسؤول:</span>
          <span>معاذ رياض</span>
        </div>
      </div>

      <div className="mb-2">
        <div className="flex justify-between font-bold border-b border-dashed border-black pb-1 mb-1 text-[11px]">
          <span className="w-1/2 text-right">الصنف</span>
          <span className="w-1/6 text-center">الكمية</span>
          <span className="w-1/3 text-left">الإجمالي</span>
        </div>

        <div className="space-y-1">
          {invoice.items.map((item: SaleItem) => (
            <div key={item.productId} className="flex justify-between items-start text-[11px]">
              <span className="w-1/2 text-right break-words">{item.name}</span>
              <span className="w-1/6 text-center font-bold">{item.quantity}</span>
              <span className="w-1/3 text-left">{item.totalItemPrice.toFixed(2)}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-dashed border-black pt-2 mt-2 space-y-1">
        <div className="flex justify-between text-sm font-bold">
          <span>المبلغ الإجمالي:</span>
          <span>{invoice.totalAmount.toFixed(2)} ج.م</span>
        </div>
      </div>

      <div className="text-center text-[10px] mt-4 pt-2 border-t border-dashed border-black">
        شكرًا لتعاملكم مع {shopName}
      </div>
    </div>
  );
});

ThermalReceipt.displayName = "ThermalReceipt";

export default SalesInvoices;