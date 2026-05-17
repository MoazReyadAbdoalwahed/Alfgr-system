import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  FileText,
  TrendingUp,
  ShoppingCart,
  DollarSign,
  Loader2,
} from "lucide-react";

import { useAppDispatch, useAppSelector } from "../../Store/Hooks";
import { fetchDashboardStats } from "../../Store/dashboard/Dashboardactions";

import {
  selectDashboardSummary,
  selectDashboardLoading,
  selectLowStockWarnings,
} from "../../Store/dashboard/Dashboardselectors";
import {
  selectAllSalesInvoices,
} from "../../Store/Sales/Salesselectors";
import {
  selectAllPurchaseInvoices,
} from "../../Store/Purchases/PurchesesSelector";


const ReportsSection = () => {
  const dispatch = useAppDispatch();

  const summary = useAppSelector(selectDashboardSummary);
  const dashboardLoading = useAppSelector(selectDashboardLoading);
  const salesInvoices = useAppSelector(selectAllSalesInvoices);
  const purchaseInvoices = useAppSelector(selectAllPurchaseInvoices);
  const lowStockItems = useAppSelector(selectLowStockWarnings);

  const [selectedReport, setSelectedReport] = useState<
    "dashboard" | "sales" | "purchases" | "low-stock"
  >("dashboard");

  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  useEffect(() => {
    dispatch(fetchDashboardStats());
  }, [dispatch]);

  const renderReportContent = () => {
    switch (selectedReport) {
      case "dashboard":
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="bg-[#1e293b] border-slate-800">
                <CardContent className="pt-6">
                  <div className="text-center">
                    <p className="text-slate-400 text-sm mb-2">إجمالي المبيعات</p>
                    <p className="text-2xl font-bold text-emerald-400">
                      {summary?.totalSales?.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                      }) || "0"} {" ج.م"}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-[#1e293b] border-slate-800">
                <CardContent className="pt-6">
                  <div className="text-center">
                    <p className="text-slate-400 text-sm mb-2">إجمالي الأرباح</p>
                    <p className="text-2xl font-bold text-indigo-400">
                      {summary?.totalProfit?.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                      }) || "0"} {" ج.م"}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-[#1e293b] border-slate-800">
                <CardContent className="pt-6">
                  <div className="text-center">
                    <p className="text-slate-400 text-sm mb-2">عدد المبيعات</p>
                    <p className="text-2xl font-bold text-blue-400">
                      {summary?.salesCount || "0"}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-[#1e293b] border-slate-800">
                <CardContent className="pt-6">
                  <div className="text-center">
                    <p className="text-slate-400 text-sm mb-2">
                      إجمالي المشتريات
                    </p>
                    <p className="text-2xl font-bold text-orange-400">
                      {summary?.totalPurchases?.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                      }) || "0"} {" ج.م"}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className="bg-[#1e293b] border-slate-800">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-slate-200 font-semibold">
                  <TrendingUp className="w-5 h-5 text-indigo-400" />
                  ملخص البيانات
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="p-3 bg-[#0f172a] rounded-lg border border-slate-800">
                    <p className="text-slate-400 text-xs mb-1">عدد المنتجات</p>
                    <p className="text-lg font-bold text-emerald-400">
                      {summary?.totalProductsCount || "0"}
                    </p>
                  </div>

                  <div className="p-3 bg-[#0f172a] rounded-lg border border-slate-800">
                    <p className="text-slate-400 text-xs mb-1">إجمالي المخزون</p>
                    <p className="text-lg font-bold text-blue-400">
                      {summary?.totalStockPieces || "0"} قطعة
                    </p>
                  </div>

                  <div className="p-3 bg-[#0f172a] rounded-lg border border-slate-800">
                    <p className="text-slate-400 text-xs mb-1">
                      عدد الشحنات الواردة
                    </p>
                    <p className="text-lg font-bold text-orange-400">
                      {summary?.purchasesCount || "0"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case "sales":
        return (
          <Card className="bg-[#1e293b] border-slate-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-slate-200">
                <TrendingUp className="w-5 h-5 text-indigo-400" />
                تفاصيل المبيعات
              </CardTitle>
            </CardHeader>
            <CardContent>
              {salesInvoices.length === 0 ? (
                <p className="text-slate-400 text-center py-8">
                  لا توجد مبيعات مسجلة حالياً
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader className="bg-slate-900/50">
                      <TableRow className="border-slate-800">
                        <TableHead className="text-slate-300 text-right">
                          رقم الفاتورة
                        </TableHead>
                        <TableHead className="text-slate-300 text-right">
                          عدد الأصناف
                        </TableHead>
                        <TableHead className="text-slate-300 text-right">
                          المبلغ الإجمالي
                        </TableHead>
                        <TableHead className="text-slate-300 text-right">
                          الربح الصافي
                        </TableHead>
                        <TableHead className="text-slate-300 text-right">
                          طريقة الدفع
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {salesInvoices.slice(0, 10).map((invoice) => (
                        <TableRow
                          key={invoice._id}
                          className="border-slate-800 hover:bg-slate-900/30"
                        >
                          <TableCell className="text-slate-200 text-right font-mono">
                            {invoice.invoiceNumber}
                          </TableCell>
                          <TableCell className="text-slate-200 text-right">
                            {invoice.items.length}
                          </TableCell>
                          <TableCell className="text-emerald-400 text-right font-bold">
                            {invoice.totalAmount.toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                            })}
                            {" ج.م"}
                          </TableCell>
                          <TableCell className="text-indigo-400 text-right font-bold">
                            {invoice.netProfit.toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                            })}
                            {" ج.م"}
                          </TableCell>
                          <TableCell className="text-slate-200 text-right">
                            {invoice.paymentMethod}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        );

      case "purchases":
        return (
          <Card className="bg-[#1e293b] border-slate-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-slate-200">
                <ShoppingCart className="w-5 h-5 text-purple-400" />
                تفاصيل المشتريات
              </CardTitle>
            </CardHeader>
            <CardContent>
              {purchaseInvoices.length === 0 ? (
                <p className="text-slate-400 text-center py-8">
                  لا توجد مشتريات مسجلة حالياً
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader className="bg-slate-900/50">
                      <TableRow className="border-slate-800">
                        <TableHead className="text-slate-300 text-right">
                          رقم الفاتورة
                        </TableHead>
                        <TableHead className="text-slate-300 text-right">
                          اسم المورد
                        </TableHead>
                        <TableHead className="text-slate-300 text-right">
                          عدد الأصناف
                        </TableHead>
                        <TableHead className="text-slate-300 text-right">
                          المبلغ الإجمالي
                        </TableHead>
                        <TableHead className="text-slate-300 text-right">
                          تاريخ الاستلام
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {purchaseInvoices.slice(0, 10).map((invoice) => (
                        <TableRow
                          key={invoice._id}
                          className="border-slate-800 hover:bg-slate-900/30"
                        >
                          <TableCell className="text-slate-200 text-right font-mono">
                            {invoice.purchaseInvoiceNumber}
                          </TableCell>
                          <TableCell className="text-slate-200 text-right">
                            {invoice.supplierName}
                          </TableCell>
                          <TableCell className="text-slate-200 text-right">
                            {invoice.items.length}
                          </TableCell>
                          <TableCell className="text-orange-400 text-right font-bold">
                            {invoice.totalInvoiceAmount.toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                            })}
                            {" ج.م"}
                          </TableCell>
                          <TableCell className="text-slate-200 text-right">
                            {invoice.receivedDate}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        );

      case "low-stock":
        return (
          <Card className="bg-[#1e293b] border-slate-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-slate-200">
                <DollarSign className="w-5 h-5 text-amber-400" />
                المنتجات الناقصة في المخزن
              </CardTitle>
            </CardHeader>
            <CardContent>
              {lowStockItems.length === 0 ? (
                <p className="text-slate-400 text-center py-8">
                  جميع المنتجات متوفرة بكميات كافية
                </p>
              ) : (
                <div className="space-y-3">
                  {lowStockItems.map((item) => (
                    <Card
                      key={item._id}
                      className="bg-[#0f172a] border-amber-500/30"
                    >
                      <CardContent className="p-4">
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="font-bold text-white">{item.name}</p>
                            <p className="text-xs text-slate-400">
                              SKU: {item.sku || "N/A"}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold text-amber-400">
                              {item.stock}
                            </p>
                            <p className="text-xs text-slate-400">
                              قطعة متبقية
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-4">
        <h2 className="text-2xl font-bold text-white">
          التقارير والإحصائيات الشاملة
        </h2>
        <p className="text-sm text-slate-400 font-medium">
          متابعة دقيقة لأداء متجر أكرام
        </p>
      </div>

      <Card className="bg-[#1e293b] border-slate-800">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-slate-200 text-base">
            <FileText className="w-5 h-5 text-indigo-400" />
            تخصيص فلاتر البحث وإعداد التقرير
          </CardTitle>
        </CardHeader>

        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            <div className="space-y-2">
              <Label className="text-slate-300 font-medium">
                نوع ومجال التقرير
              </Label>
              <Select
                value={selectedReport}
                onValueChange={(v) =>
                  setSelectedReport(v as any)
                }
              >
                <SelectTrigger className="bg-[#0f172a] border-slate-800 text-slate-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#1e293b] border-slate-800 text-slate-200">
                  <SelectItem value="dashboard">📊 لوحة تحكم عامة</SelectItem>
                  <SelectItem value="sales">💰 تقرير المبيعات</SelectItem>
                  <SelectItem value="purchases">🛒 تقرير المشتريات</SelectItem>
                  <SelectItem value="low-stock">⚠️ المنتجات الناقصة</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-300 font-medium">تاريخ البداية</Label>
              <Input
                type="date"
                value={dateFrom}
                className="bg-[#0f172a] border-slate-800 text-slate-200"
                onChange={(e) => setDateFrom(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label className="text-slate-300 font-medium">تاريخ النهاية</Label>
              <Input
                type="date"
                value={dateTo}
                className="bg-[#0f172a] border-slate-800 text-slate-200"
                onChange={(e) => setDateTo(e.target.value)}
              />
            </div>

            <div>
              {dashboardLoading ? (
                <div className="flex items-center justify-center gap-2 text-slate-400">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-sm">جاري التحميل...</span>
                </div>
              ) : null}
            </div>
          </div>
        </CardContent>
      </Card>

      {dashboardLoading && !summary ? (
        <Card className="bg-[#1e293b] border-slate-800">
          <CardContent className="py-16 flex items-center justify-center gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
            <p className="text-slate-400">جاري تحميل البيانات...</p>
          </CardContent>
        </Card>
      ) : (
        <div className="transition-all duration-300">
          {renderReportContent()}
        </div>
      )}
    </div>
  );
};

export default ReportsSection;

