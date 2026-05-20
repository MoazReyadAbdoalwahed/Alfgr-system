import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Package, FileText, BarChart3, Plus, Search, Calculator, Receipt } from "lucide-react";
import SalesInterface from "@/components/SalesInterface";
import ProductManagement from "@/components/ProductManagement";
import PurchaseInvoices from "@/components/PurchaseInvoices";
import ReportsSection from "@/components/ReportsSection";
import SalesInvoices from "@/components/SalesInvoices";
import ReturnInvoices from "@/components/ReturnsInterface";

const Index = () => {
  const [activeTab, setActiveTab] = useState("sales");

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-100 font-sans" dir="rtl">
      {/* Header الترويسة العلوية بالثيم الداكن */}
      <div className="bg-[#1e293b]/80 backdrop-blur-md border-b border-slate-800 sticky top-0 z-50 shadow-lg">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-md shadow-indigo-900/30">
                <Calculator className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-black text-white tracking-wide">
                  نظام نقطة البيع المتكامل
                </h1>
                <p className="text-xs text-slate-400">إدارة ذكية وشاملة للمبيعات والمخزون المحلي</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-0.5 text-xs font-medium">
                متصل بالمخزن
              </Badge>
              <Badge variant="outline" className="text-indigo-400 border-indigo-500/20 bg-indigo-500/5 px-2.5 py-0.5 text-xs font-medium">
                المتجر الرئيسي
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content المحتوى الرئيسي وشريط التبويبات */}
      <div className="container mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          {/* Navigation Tabs - شريط التنقل المتوافق مع الثيم المظلم */}
          <TabsList className="grid w-full grid-cols-6 bg-[#1e293b] border border-slate-800 h-16 p-1 rounded-xl shadow-xl" dir="rtl">
            <TabsTrigger
              value="reports"
              className="flex-col gap-1 text-slate-400 hover:text-slate-200 py-1.5 rounded-lg data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-600 data-[state=active]:to-purple-600 data-[state=active]:text-white data-[state=active]:shadow-md transition-all"
            >
              <BarChart3 className="w-4 h-4" />
              <span className="text-[11px] font-bold">التقارير والتحليلات</span>
            </TabsTrigger>
            <TabsTrigger
              value="invoices"
              className="flex-col gap-1 text-slate-400 hover:text-slate-200 py-1.5 rounded-lg data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-600 data-[state=active]:to-purple-600 data-[state=active]:text-white data-[state=active]:shadow-md transition-all"
            >
              <FileText className="w-4 h-4" />
              <span className="text-[11px] font-bold">فواتير الشراء</span>
            </TabsTrigger>
            <TabsTrigger
              value="sales-invoices"
              className="flex-col gap-1 text-slate-400 hover:text-slate-200 py-1.5 rounded-lg data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-600 data-[state=active]:to-purple-600 data-[state=active]:text-white data-[state=active]:shadow-md transition-all"
            >
              <Receipt className="w-4 h-4" />
              <span className="text-[11px] font-bold">فواتير المبيعات</span>
            </TabsTrigger>
            <TabsTrigger
              value="return-invoices"
              className="flex-col gap-1 text-slate-400 hover:text-slate-200 py-1.5 rounded-lg data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-600 data-[state=active]:to-purple-600 data-[state=active]:text-white data-[state=active]:shadow-md transition-all"
            >
              <FileText className="w-4 h-4" />
              <span className="text-[11px] font-bold">مرتجعات</span>
            </TabsTrigger>
            <TabsTrigger
              value="products"
              className="flex-col gap-1 text-slate-400 hover:text-slate-200 py-1.5 rounded-lg data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-600 data-[state=active]:to-purple-600 data-[state=active]:text-white data-[state=active]:shadow-md transition-all"
            >
              <Package className="w-4 h-4" />
              <span className="text-[11px] font-bold">إدارة المنتجات</span>
            </TabsTrigger>
            <TabsTrigger
              value="sales"
              className="flex-col gap-1 text-slate-400 hover:text-slate-200 py-1.5 rounded-lg data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-600 data-[state=active]:to-purple-600 data-[state=active]:text-white data-[state=active]:shadow-md transition-all"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="text-[11px] font-bold">السلة</span>
            </TabsTrigger>
          </TabsList>

          {/* Tab Content حقن المكونات الداخلية للمشروع */}
          <div className="mt-6 focus-visible:outline-none focus-visible:ring-0">
            <TabsContent value="sales" className="m-0 focus-visible:outline-none">
              <SalesInterface />
            </TabsContent>

            <TabsContent value="products" className="m-0 focus-visible:outline-none">
              <ProductManagement />
            </TabsContent>

            <TabsContent value="sales-invoices" className="m-0 focus-visible:outline-none">
              <SalesInvoices />
            </TabsContent>

            <TabsContent value="return-invoices" className="m-0 focus-visible:outline-none">
              <ReturnInvoices />
            </TabsContent>

            <TabsContent value="invoices" className="m-0 focus-visible:outline-none">
              <PurchaseInvoices />
            </TabsContent>

            <TabsContent value="reports" className="m-0 focus-visible:outline-none">
              <ReportsSection />
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  );
};

export default Index;