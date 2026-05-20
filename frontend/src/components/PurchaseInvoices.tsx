import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FileText, Plus, Calendar, Building, Receipt, Trash2, Loader2, Search, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAppDispatch, useAppSelector } from "../../Store/Hooks";
import { addPurchaseInvoice, fetchAllPurchases } from "../../Store/Purchases/Purchasesactions";
import { selectAllPurchaseInvoices, selectPurchasesLoading, selectPurchasesError } from "../../Store/Purchases/PurchesesSelector";
import { clearError } from "../../Store/Purchases/Purchasesactions";

interface Category {
  id: string;
  name: string;
  color: string;
}

const PurchaseInvoices = () => {
  const dispatch = useAppDispatch();

  // Redux state
  const invoices = useAppSelector(selectAllPurchaseInvoices);
  const loading = useAppSelector(selectPurchasesLoading);
  const error = useAppSelector(selectPurchasesError);

  // Local state
  const [categories] = useState<Category[]>([
    { id: "1", name: "زجاج وكريستال", color: "#3B82F6" },
    { id: "2", name: "أطقم طهي", color: "#10B981" },
    { id: "3", name: "أجهزة كهربائية خفيفة", color: "#F59E0B" }
  ]);

  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);
  const [isInvoiceDialogOpen, setIsInvoiceDialogOpen] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // شريط البحث المضاف
  const [searchQuery, setSearchQuery] = useState("");

  const [invoiceData, setInvoiceData] = useState({
    purchaseInvoiceNumber: "",
    supplierName: "",
    receivedDate: new Date().toISOString().split('T')[0]
  });

  const [invoiceItems, setInvoiceItems] = useState<any[]>([
    { name: "", barcode: "", quantityReceived: 1, purchasePrice: 0, suggestedSalePrice: 0, suggestedWholesalePrice: 0 }
  ]);

  const { toast } = useToast();

  // Fetch purchases on mount
  useEffect(() => {
    dispatch(fetchAllPurchases());
  }, [dispatch]);

  // Handle errors
  useEffect(() => {
    if (error) {
      toast({
        title: "خطأ",
        description: error,
        variant: "destructive"
      });
      dispatch(clearError());
    }
  }, [error, dispatch, toast]);

  // منطق الفلترة المعتمد على شريط البحث
  const filteredInvoices = invoices.filter((invoice) => {
    const query = searchQuery.toLowerCase().trim();
    return (
      invoice.purchaseInvoiceNumber.toLowerCase().includes(query) ||
      invoice.supplierName.toLowerCase().includes(query)
    );
  });

  const addInvoiceItem = () => {
    setInvoiceItems([...invoiceItems, { name: "", barcode: "", quantityReceived: 1, purchasePrice: 0, suggestedSalePrice: 0, suggestedWholesalePrice: 0 }]);
  };

  const updateInvoiceItem = (index: number, field: string, value: any) => {
    const updatedItems = invoiceItems.map((item, i) =>
      i === index ? { ...item, [field]: value } : item
    );
    setInvoiceItems(updatedItems);
  };

  const removeInvoiceItem = (index: number) => {
    if (invoiceItems.length > 1) {
      setInvoiceItems(invoiceItems.filter((_, i) => i !== index));
    }
  };

  const calculateTotal = () => {
    return invoiceItems.reduce((total, item) => total + (item.quantityReceived * item.purchasePrice), 0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!invoiceData.purchaseInvoiceNumber || !invoiceData.supplierName || !invoiceData.receivedDate) {
      toast({
        title: "بيانات غير مكتملة",
        description: "يرجى ملء جميع الحقول الأساسية للفاتورة الموردة",
        variant: "destructive"
      });
      return;
    }

    const validItems = invoiceItems.filter(item => item.name && item.quantityReceived > 0 && item.purchasePrice > 0);

    if (validItems.length === 0) {
      toast({
        title: "مخزن فارغ",
        description: "يجب إضافة بند منتج واحد صالح على الأقل يحتوي على سعر وكمية",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await dispatch(addPurchaseInvoice({
        purchaseInvoiceNumber: invoiceData.purchaseInvoiceNumber,
        supplierName: invoiceData.supplierName,
        receivedDate: invoiceData.receivedDate,
        items: validItems
      })).unwrap();

      toast({
        title: "تم استلام الشحنة",
        description: `تم إدراج فاتورة الشراء رقم ${invoiceData.purchaseInvoiceNumber} بنجاح إلى المخازن`,
      });

      setIsAddDialogOpen(false);
      setInvoiceData({ purchaseInvoiceNumber: "", supplierName: "", receivedDate: new Date().toISOString().split('T')[0] });
      setInvoiceItems([{ name: "", barcode: "", quantityReceived: 1, purchasePrice: 0, suggestedSalePrice: 0, suggestedWholesalePrice: 0 }]);
    } catch (err: any) {
      toast({
        title: "خطأ",
        description: err || "فشل إضافة الفاتورة",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 text-slate-100" dir="rtl">
      {/* Header */}
      <Card className="bg-[#1e293b] border-slate-800 shadow-lg">
        <CardHeader className="py-5">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2 text-white text-xl font-black">
                <FileText className="w-5 h-5 text-indigo-400" />
                أوامر وفواتير الشراء (الواردة)
              </CardTitle>
              <p className="text-xs text-slate-400">
                تسجيل السلع والكميات الموردة لزيادة مخزون الأرفف الفعلي
              </p>
            </div>

            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 font-bold shadow-md shadow-indigo-950/40"
                  disabled={loading || isSubmitting}
                >
                  {loading || isSubmitting ? <Loader2 className="w-4 h-4 ml-2 animate-spin" /> : <Plus className="w-4 h-4 ml-2" />}
                  إضافة فاتورة واردة جديدة
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-5xl bg-[#1e293b] border-slate-800 text-slate-100 max-h-[90vh] overflow-y-auto" dir="rtl">
                <DialogHeader>
                  <DialogTitle className="text-white font-bold border-b border-slate-800 pb-3">إدراج فاتورة توريد للمخزن</DialogTitle>
                  <DialogDescription className="sr-only">نموذج إضافة فاتورة شراء جديدة</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-6 pt-2">

                  {/* Invoice Metadata */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-[#0f172a] rounded-xl border border-slate-800/60">
                    <div className="space-y-1.5">
                      <Label htmlFor="invoiceNumber" className="text-xs font-bold text-slate-300">رقم فاتورة المورد *</Label>
                      <Input
                        id="invoiceNumber"
                        value={invoiceData.purchaseInvoiceNumber}
                        onChange={(e) => setInvoiceData({ ...invoiceData, purchaseInvoiceNumber: e.target.value })}
                        placeholder="مثال: PUR-9902"
                        className="bg-[#1e293b] border-slate-700 focus:border-indigo-500 font-mono text-slate-100 h-10"
                        required
                        disabled={isSubmitting}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="supplier" className="text-xs font-bold text-slate-300">الشركة الموردة *</Label>
                      <Input
                        id="supplier"
                        value={invoiceData.supplierName}
                        onChange={(e) => setInvoiceData({ ...invoiceData, supplierName: e.target.value })}
                        placeholder="اسم المورد أو المصنع"
                        className="bg-[#1e293b] border-slate-700 focus:border-indigo-500 text-slate-100 h-10"
                        required
                        disabled={isSubmitting}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="date" className="text-xs font-bold text-slate-300">تاريخ الاستلام الفعلي *</Label>
                      <Input
                        id="date"
                        type="date"
                        value={invoiceData.receivedDate}
                        onChange={(e) => setInvoiceData({ ...invoiceData, receivedDate: e.target.value })}
                        className="bg-[#1e293b] border-slate-700 focus:border-indigo-500 text-slate-100 h-10"
                        required
                        disabled={isSubmitting}
                      />
                    </div>
                  </div>

                  {/* Invoice Items */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <Label className="text-sm font-black text-indigo-400">حصر السلع المستلمة</Label>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="border-slate-700 hover:bg-slate-800 !text-black font-bold"
                        onClick={addInvoiceItem}
                        disabled={isSubmitting}
                      >
                        <Plus className="w-3.5 h-3.5 ml-1.5" />
                        بند منتج جديد
                      </Button>
                    </div>

                    <div className="space-y-3">
                      {invoiceItems.map((item, index) => (
                        <div key={index} className="p-4 bg-[#0f172a] border border-slate-800 rounded-xl relative group">
                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-3">
                            <div className="space-y-1">
                              <span className="text-[11px] text-slate-400">اسم الصنف المعرف</span>
                              <Input
                                value={item.name}
                                onChange={(e) => updateInvoiceItem(index, 'name', e.target.value)}
                                placeholder="طقم عشاء، مقلاة..."
                                className="bg-[#1e293b] border-slate-800 text-xs text-slate-100"
                                disabled={isSubmitting}
                              />
                            </div>
                            <div className="space-y-1">
                              <span className="text-[11px] text-slate-400">كود الباركود</span>
                              <Input
                                value={item.barcode}
                                onChange={(e) => updateInvoiceItem(index, 'barcode', e.target.value)}
                                placeholder="622..."
                                className="bg-[#1e293b] border-slate-800 text-xs font-mono text-slate-100"
                                disabled={isSubmitting}
                              />
                            </div>
                            <div className="space-y-1">
                              <span className="text-[11px] text-slate-400">الكمية الموردة</span>
                              <Input
                                type="number"
                                min="1"
                                value={item.quantityReceived === 0 ? "" : item.quantityReceived}
                                onChange={(e) => updateInvoiceItem(index, 'quantityReceived', parseInt(e.target.value) || 0)}
                                className="bg-[#1e293b] border-slate-800 text-xs font-mono text-slate-100"
                                disabled={isSubmitting}
                              />
                            </div>
                            <div className="space-y-1">
                              <span className="text-[11px] text-slate-400">سعر الشراء (ج.م)</span>
                              <Input
                                type="number"
                                step="0.01"
                                value={item.purchasePrice === 0 ? "" : item.purchasePrice}
                                onChange={(e) => updateInvoiceItem(index, 'purchasePrice', parseFloat(e.target.value) || 0)}
                                className="bg-[#1e293b] border-slate-800 text-xs font-mono text-emerald-400"
                                disabled={isSubmitting}
                              />
                            </div>
                            <div className="space-y-1">
                              <span className="text-[11px] text-slate-400">سعر البيع المقترح</span>
                              <Input
                                type="number"
                                step="0.01"
                                value={item.suggestedSalePrice === 0 ? "" : item.suggestedSalePrice}
                                onChange={(e) => updateInvoiceItem(index, 'suggestedSalePrice', parseFloat(e.target.value) || 0)}
                                className="bg-[#1e293b] border-slate-800 text-xs font-mono text-indigo-400"
                                disabled={isSubmitting}
                              />
                            </div>
                            <div className="space-y-1">
                              <span className="text-[11px] text-slate-400">سعر جملة</span>
                              <Input
                                type="number"
                                step="0.01"
                                value={item.suggestedWholesalePrice === 0 ? "" : item.suggestedWholesalePrice}
                                onChange={(e) => updateInvoiceItem(index, 'suggestedWholesalePrice', parseFloat(e.target.value) || 0)}
                                className="bg-[#1e293b] border-slate-800 text-xs font-mono text-blue-400"
                                disabled={isSubmitting}
                              />
                            </div>
                          </div>

                          {/* Delete Button */}
                          {invoiceItems.length > 1 && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => removeInvoiceItem(index)}
                              className="absolute top-2 left-2 text-rose-500 hover:text-rose-400 hover:bg-rose-500/10 h-7 w-7 rounded-lg"
                              disabled={isSubmitting}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Total Calculation */}
                  <div className="bg-[#0f172a] p-4 rounded-xl border border-slate-800 flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-400">فاتورة حسابية مستحقة للمورد:</span>
                    <span className="text-lg font-black text-emerald-400 font-mono">
                      {calculateTotal().toLocaleString(undefined, { minimumFractionDigits: 2 })} ج.م
                    </span>
                  </div>

                  {/* Form Actions */}
                  <div className="flex gap-2">
                    <Button
                      type="submit"
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700 font-bold text-sm shadow-md"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? <Loader2 className="w-4 h-4 ml-2 animate-spin" /> : null}
                      اعتماد الفاتورة وضخ المنتجات للمخزون
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      className="border-slate-700 hover:bg-slate-800 !text-black font-bold" onClick={() => setIsAddDialogOpen(false)}
                      disabled={isSubmitting}
                    >
                      إلغاء الأمر
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
      </Card>

      {/* Invoices List */}
      <Card className="bg-[#1e293b] border-slate-800 shadow-md">
        <CardHeader className="py-4 border-b border-slate-800/60 pb-5">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <CardTitle className="flex items-center gap-2 text-slate-200 text-sm font-bold">
              <Receipt className="w-4 h-4 text-slate-400" />
              بيانات الشحنات الموردة السابقة ({filteredInvoices.length})
            </CardTitle>

            {/* مكون شريط البحث */}
            <div className="relative w-full sm:w-72">
              <Search className="absolute right-3 top-2.5 h-4 w-4 text-slate-500" />
              <Input
                type="text"
                placeholder="ابحث برقم الفاتورة أو المورد..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-[#0f172a] border-slate-800 text-slate-200 pl-9 pr-9 h-9 text-xs rounded-lg focus:border-indigo-500 placeholder:text-slate-500"
              />
              {searchQuery && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setSearchQuery("")}
                  className="absolute left-1 top-1 h-7 w-7 text-slate-500 hover:text-slate-300 hover:bg-transparent"
                >
                  <X className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          {loading && invoices.length === 0 ? (
            <div className="text-center py-16 text-slate-500">
              <Loader2 className="w-12 h-12 mx-auto mb-3 text-slate-700 stroke-1 animate-spin" />
              <p className="text-sm">جاري تحميل الفواتير...</p>
            </div>
          ) : invoices.length === 0 ? (
            <div className="text-center py-16 text-slate-500">
              <FileText className="w-12 h-12 mx-auto mb-3 text-slate-700 stroke-1" />
              <p className="text-sm">لم يتم قيد أي فواتير شراء إلى السجل للمخزن المطور بعد</p>
            </div>
          ) : filteredInvoices.length === 0 ? (
            <div className="text-center py-16 text-slate-500">
              <Search className="w-12 h-12 mx-auto mb-3 text-slate-700 stroke-1" />
              <p className="text-sm">لا توجد نتائج تطابق بحثك الحالي عن "{searchQuery}"</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredInvoices.map((invoice) => (
                <Card
                  key={invoice._id}
                  className="bg-[#0f172a] border-slate-800 hover:border-slate-700 transition-all duration-200 cursor-pointer shadow-sm group"
                  onClick={() => {
                    setSelectedInvoice(invoice);
                    setIsInvoiceDialogOpen(true);
                  }}
                >
                  <CardContent className="p-4 flex flex-col justify-between h-full space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-indigo-400 border-indigo-500/20 bg-indigo-500/5 font-mono text-xs font-bold">
                            {invoice.purchaseInvoiceNumber}
                          </Badge>
                          <span className="text-xs text-slate-400">
                            {invoice.items.length} أصناف مسجلة
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-slate-500" />
                            {invoice.receivedDate}
                          </div>
                          <div className="flex items-center gap-1">
                            <Building className="w-3.5 h-3.5 text-slate-500" />
                            {invoice.supplierName}
                          </div>
                        </div>
                      </div>

                      <div className="text-left">
                        <div className="text-base font-black text-amber-500 font-mono">
                          {invoice.totalInvoiceAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })} ج.م
                        </div>
                        <span className="text-[10px] text-indigo-400 underline opacity-0 group-hover:opacity-100 transition-opacity block mt-1">
                          تفاصيل البنود والأسعار ←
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

      {/* Invoice Details Dialog */}
      <Dialog open={isInvoiceDialogOpen} onOpenChange={setIsInvoiceDialogOpen}>
        <DialogContent className="max-w-4xl bg-[#1e293b] border-slate-800 text-slate-100 max-h-[90vh] overflow-y-auto" dir="rtl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-white font-bold text-lg border-b border-slate-800 pb-3">
              <FileText className="w-5 h-5 text-indigo-400" />
              تفاصيل الفاتورة المستلمة {selectedInvoice?.purchaseInvoiceNumber}
            </DialogTitle>
            <DialogDescription className="sr-only">عرض تفاصيل فاتورة الشراء المستلمة</DialogDescription>
          </DialogHeader>

          {selectedInvoice && (
            <div className="space-y-5 pt-2">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-[#0f172a] border border-slate-800/60 rounded-xl">
                <div>
                  <span className="text-[11px] text-slate-500 block mb-0.5">رقم مرجع الفاتورة</span>
                  <p className="font-mono font-bold text-xs text-slate-200">{selectedInvoice.purchaseInvoiceNumber}</p>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 block mb-0.5">تاريخ التوريد</span>
                  <p className="font-bold text-xs text-slate-200">{selectedInvoice.receivedDate}</p>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 block mb-0.5">الجهة الموردة</span>
                  <p className="font-bold text-xs text-slate-200">{selectedInvoice.supplierName}</p>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 block mb-0.5">الإجمالي</span>
                  <p className="font-bold text-xs text-amber-400">{selectedInvoice.totalInvoiceAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })} ج.م</p>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold text-slate-300 mb-3">بيان السلع المضافة لرصيد المخزن</h3>
                <div className="border border-slate-800 rounded-xl overflow-hidden bg-[#0f172a]">
                  <Table>
                    <TableHeader className="bg-slate-900/50 border-b border-slate-800">
                      <TableRow className="border-b border-slate-800 hover:bg-transparent">
                        <TableHead className="text-right text-slate-400 text-xs font-bold">اسم المنتج</TableHead>
                        <TableHead className="text-right text-slate-400 text-xs font-bold">الباركود</TableHead>
                        <TableHead className="text-center text-slate-400 text-xs font-bold">سعر الشراء</TableHead>
                        <TableHead className="text-center text-slate-400 text-xs font-bold">الكمية</TableHead>
                        <TableHead className="text-left text-slate-400 text-xs font-bold">الإجمالي</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedInvoice.items.map((item: any, index: number) => (
                        <TableRow key={index} className="border-b border-slate-800 text-xs">
                          <TableCell className="text-slate-200 text-right">{item.name}</TableCell>
                          <TableCell className="text-slate-400 text-right font-mono text-[10px]">{item.barcode || "N/A"}</TableCell>
                          <TableCell className="text-emerald-400 text-center font-mono">{item.purchasePrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}</TableCell>
                          <TableCell className="text-blue-400 text-center font-bold">{item.quantityReceived}</TableCell>
                          <TableCell className="text-amber-400 text-left font-mono">{(item.quantityReceived * item.purchasePrice).toLocaleString(undefined, { minimumFractionDigits: 2 })}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PurchaseInvoices;