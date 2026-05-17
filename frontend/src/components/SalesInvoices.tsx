import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Receipt, FileText, Calendar, User, Printer } from "lucide-react";

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  barcode?: string;
}

interface SaleInvoice {
  id: string;
  invoiceNumber: string;
  date: string;
  time: string;
  items: CartItem[];
  total: number;
  cashier: string;
}

const SalesInvoices = () => {
  const [selectedInvoice, setSelectedInvoice] = useState<SaleInvoice | null>(null);
  const [isInvoiceDialogOpen, setIsInvoiceDialogOpen] = useState(false);

  // تحديث البيانات التجريبية لتطابق نشاط الأدوات المنزلية والعملة المحلية
  const mockSalesInvoices: SaleInvoice[] = [
    {
      id: "1",
      invoiceNumber: "INV-20260516-0042",
      date: "2026-05-16",
      time: "14:30",
      items: [
        { id: "1", name: "طقم كاسات كريستال", price: 450.0, quantity: 1 },
        { id: "2", name: "أطباق أركوبال فرنسي (قطعة)", price: 85.0, quantity: 6 },
      ],
      total: 960.0,
      cashier: "معاذ رياض"
    },
    {
      id: "2",
      invoiceNumber: "INV-20260516-0043",
      date: "2026-05-16",
      time: "15:45",
      items: [
        { id: "4", name: "طقم حلل جرانيت سافلون", price: 2100.0, quantity: 1 },
      ],
      total: 2100.0,
      cashier: "معاذ رياض"
    }
  ];

  return (
    <div className="space-y-6 text-slate-100" dir="rtl">
      {/* Upper Counter الترويسة العلوية */}
      <Card className="bg-[#1e293b] border-slate-800 shadow-lg">
        <CardHeader className="py-4 flex flex-row items-center justify-between space-y-0">
          <div className="space-y-1">
            <CardTitle className="flex items-center gap-2 text-white text-lg font-bold">
              <FileText className="w-5 h-5 text-indigo-400" />
              سجل فواتير المبيعات
            </CardTitle>
            <p className="text-xs text-slate-400">مراجعة وطباعة فواتير الخزينة الحالية</p>
          </div>
          <Badge className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-mono font-bold px-3 py-1">
            إجمالي المحصلة: {mockSalesInvoices.length} فاتورة
          </Badge>
        </CardHeader>
      </Card>

      {/* Sales Invoices List قائمة فواتير المبيعات */}
      <Card className="bg-[#1e293b] border-slate-800 shadow-md">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-slate-200 text-sm font-bold">
            <Receipt className="w-4 h-4 text-slate-400" />
            العمليات الأخيرة المكتملة
          </CardTitle>
        </CardHeader>
        <CardContent>
          {mockSalesInvoices.length === 0 ? (
            <div className="text-center py-16 text-slate-500">
              <Receipt className="w-12 h-12 mx-auto mb-4 text-slate-600 stroke-1" />
              <p className="text-sm">لا توجد فواتير مبيعات مسجلة في الوردية الحالية</p>
              <p className="text-xs text-slate-500 mt-1">تظهر البيانات هنا مباشرة بعد تأكيد الدفع في الكاشير</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {mockSalesInvoices.map((invoice) => (
                <Card
                  key={invoice.id}
                  className="bg-[#0f172a] border-slate-800 hover:border-slate-700 transition-all duration-200 cursor-pointer shadow-sm group"
                  onClick={() => {
                    setSelectedInvoice(invoice);
                    setIsInvoiceDialogOpen(true);
                  }}
                >
                  <CardContent className="p-4 flex flex-col justify-between h-full space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-indigo-400 border-indigo-500/20 bg-indigo-500/5 font-mono text-xs">
                            {invoice.invoiceNumber}
                          </Badge>
                          <span className="text-xs text-slate-400 font-medium">
                            {invoice.items.reduce((acc, item) => acc + item.quantity, 0)} قطع مباعة
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400 pt-1">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-slate-500" />
                            {invoice.date} • {invoice.time}
                          </div>
                          <div className="flex items-center gap-1">
                            <User className="w-3.5 h-3.5 text-slate-500" />
                            كاشير: {invoice.cashier}
                          </div>
                        </div>
                      </div>

                      <div className="text-left">
                        <div className="text-base font-black text-emerald-400 font-mono">
                          {invoice.total.toLocaleString(undefined, { minimumFractionDigits: 2 })} ج.م
                        </div>
                        <span className="text-[10px] text-indigo-400 underline opacity-0 group-hover:opacity-100 transition-opacity block mt-1">
                          عرض الفاتورة ←
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Invoice Details Dialog نافذة تفاصيل الفاتورة المنبثقة */}
      <Dialog open={isInvoiceDialogOpen} onOpenChange={setIsInvoiceDialogOpen}>
        <DialogContent className="max-w-3xl bg-[#1e293b] border-slate-800 text-slate-100 max-h-[90vh] overflow-y-auto" dir="rtl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-white font-bold text-lg border-b border-slate-800 pb-3">
              <Receipt className="w-5 h-5 text-indigo-400" />
              تفاصيل إيصال الدفع الرقمي
            </DialogTitle>
          </DialogHeader>

          {selectedInvoice && (
            <div className="space-y-6 pt-2">
              {/* Invoice Meta Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-[#0f172a] border border-slate-800/60 rounded-xl font-sans">
                <div>
                  <span className="text-[11px] text-slate-500 block mb-0.5">رقم الفاتورة</span>
                  <p className="font-mono font-bold text-xs text-slate-200">{selectedInvoice.invoiceNumber}</p>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 block mb-0.5">تاريخ المعاملة</span>
                  <p className="font-bold text-xs text-slate-200">{selectedInvoice.date}</p>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 block mb-0.5">توقيت القيد</span>
                  <p className="font-mono text-xs text-slate-200">{selectedInvoice.time}</p>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 block mb-0.5">المسؤول القائم</span>
                  <p className="font-bold text-xs text-slate-200">{selectedInvoice.cashier}</p>
                </div>
              </div>

              {/* Invoice Table المنتجات المدرجة */}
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
                      {selectedInvoice.items.map((item, index) => (
                        <TableRow key={index} className="border-b border-slate-800/40 hover:bg-slate-800/20 transition-colors">
                          <TableCell className="font-medium text-xs text-white">{item.name}</TableCell>
                          <TableCell className="text-center font-mono text-xs text-slate-300">{item.price.toFixed(2)} ج.م</TableCell>
                          <TableCell className="text-center font-mono text-xs text-indigo-400 font-bold">{item.quantity}</TableCell>
                          <TableCell className="text-left font-mono text-xs text-slate-200 font-semibold">
                            {(item.price * item.quantity).toFixed(2)} ج.م
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>

              {/* Total Summary صافي الحساب */}
              <div className="border-t border-slate-800 pt-4">
                <div className="flex justify-between items-center bg-[#0f172a] p-4 rounded-xl border border-slate-800">
                  <span className="text-sm font-bold text-slate-300">المبلغ الإجمالي الصافي:</span>
                  <span className="text-xl font-black text-emerald-400 font-mono">
                    {selectedInvoice.total.toLocaleString(undefined, { minimumFractionDigits: 2 })} ج.م
                  </span>
                </div>
              </div>

              {/* Action Buttons أزرار التحكم */}
              <div className="flex gap-2 pt-2">
                <Button className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md transition-colors">
                  <Printer className="w-4 h-4 ml-2" />
                  أمر طباعة الإيصال الفوري (Thermal)
                </Button>
                <Button variant="outline" className="border-slate-700 hover:bg-slate-800 text-slate-300" onClick={() => setIsInvoiceDialogOpen(false)}>
                  إغلاق النافذة
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SalesInvoices;