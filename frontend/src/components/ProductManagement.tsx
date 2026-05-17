import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Package, Plus, Search, Edit, Trash2, Barcode, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAppDispatch, useAppSelector } from "../../Store/Hooks";
import { fetchAllProducts, addProduct, updateProduct, deleteProduct, clearError } from "../../Store/product/Productsactions";
import { selectAllProducts, selectProductsLoading, selectProductsError } from "../../Store/product/ProductsSelectors";
import CategoryManagement from "./CategoryManagement";

interface Category {
  id: string;
  name: string;
  description?: string;
  color: string;
}

const ProductManagement = () => {
  // Redux state
  const dispatch = useAppDispatch();
  const products = useAppSelector(selectAllProducts);
  const loading = useAppSelector(selectProductsLoading);
  const error = useAppSelector(selectProductsError);

  // Local state
  const [categories, setCategories] = useState<Category[]>([
    { id: "1", name: "زجاج وكريستال", color: "#3B82F6" },
    { id: "2", name: "أطقم سفرة وعشاء", color: "#10B981" },
    { id: "3", name: "أطقم طهي وجرانيت", color: "#F59E0B" }
  ]);

  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: "",
    salePrice: "",
    wholesalePrice: "",
    stock: "",
    sku: "",
    category: ""
  });

  const { toast } = useToast();

  // Fetch products on mount
  useEffect(() => {
    dispatch(fetchAllProducts());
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

  const generateBarcode = () => {
    const barcode = "BC-" + Math.floor(10000000 + Math.random() * 90000000).toString();
    setFormData({ ...formData, sku: barcode });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.salePrice) {
      toast({
        title: "خطأ في البيانات",
        description: "يرجى ملء جميع الحقول المطلوبة لتسجيل المنتج",
        variant: "destructive"
      });
      return;
    }

    const productData = {
      name: formData.name,
      salePrice: parseFloat(formData.salePrice),
      wholesalePrice: parseFloat(formData.wholesalePrice) || 0,
      stock: parseInt(formData.stock) || 0,
      sku: formData.sku,
      category: formData.category
    };

    if (editingProduct) {
      dispatch(updateProduct({
        id: editingProduct._id,
        data: productData
      }));
      toast({
        title: "تم تحديث المنتج",
        description: `تم تعديل بيانات ${formData.name} بنجاح`,
      });
    } else {
      dispatch(addProduct(productData));
      toast({
        title: "تم إضافة المنتج",
        description: `تم إدراج ${formData.name} في المخزن بنجاح`,
      });
    }

    setIsDialogOpen(false);
    setEditingProduct(null);
    setFormData({ name: "", salePrice: "", wholesalePrice: "", stock: "", sku: "", category: "" });
  };

  const handleEdit = (product: any) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      salePrice: product.salePrice.toString(),
      wholesalePrice: product.wholesalePrice.toString(),
      stock: product.stock.toString(),
      sku: product.sku || "",
      category: product.category || ""
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    dispatch(deleteProduct(id));
    toast({
      title: "تم حذف المنتج",
      description: "تم إزالة المنتج من سجلات المخزن بنجاح",
    });
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.sku?.includes(searchTerm)
  );

  const getCategoryColor = (categoryName: string) => {
    const category = categories.find(c => c.name === categoryName);
    return category?.color || "#6B7280";
  };

  return (
    <div className="space-y-6 text-slate-100" dir="rtl">
      {/* Upper Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">إدارة المنتجات والمخزون</h2>
          <p className="text-xs text-slate-400 mt-0.5">تعديل، إضافة وحذف السلع في قاعدة البيانات</p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-lg shadow-indigo-900/30"
              disabled={loading}
              onClick={() => {
                setEditingProduct(null);
                setFormData({ name: "", salePrice: "", wholesalePrice: "", stock: "", sku: "", category: "" });
              }}
            >
              {loading ? <Loader2 className="w-4 h-4 ml-2 animate-spin" /> : <Plus className="w-4 h-4 ml-2" />}
              إضافة منتج جديد للمخزن
            </Button>
          </DialogTrigger>

          <DialogContent className="sm:max-w-md bg-[#1e293b] border-slate-800 text-slate-100" dir="rtl">
            <DialogHeader>
              <DialogTitle className="text-white font-bold text-lg">
                {editingProduct ? "تعديل تفاصيل المنتج الحالي" : "إضافة منتج جديد للمستودع"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-2">
              <div>
                <Label htmlFor="name" className="text-slate-300 block mb-1.5 text-xs font-bold">اسم المنتج *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="مثال: طقم حلل تيفال"
                  className="bg-[#0f172a] border-slate-700 text-white placeholder-slate-500 focus:border-indigo-500"
                  required
                  disabled={loading}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="salePrice" className="text-slate-300 block mb-1.5 text-xs font-bold">سعر البيع (ج.م) *</Label>
                  <Input
                    id="salePrice"
                    type="number"
                    step="0.01"
                    value={formData.salePrice}
                    onChange={(e) => setFormData({ ...formData, salePrice: e.target.value })}
                    placeholder="0.00"
                    className="bg-[#0f172a] border-slate-700 text-white placeholder-slate-500 focus:border-indigo-500"
                    required
                    disabled={loading}
                  />
                </div>
                <div>
                  <Label htmlFor="wholesalePrice" className="text-slate-300 block mb-1.5 text-xs font-bold">سعر الجملة (ج.م)</Label>
                  <Input
                    id="wholesalePrice"
                    type="number"
                    step="0.01"
                    value={formData.wholesalePrice}
                    onChange={(e) => setFormData({ ...formData, wholesalePrice: e.target.value })}
                    placeholder="0.00"
                    className="bg-[#0f172a] border-slate-700 text-white placeholder-slate-500 focus:border-indigo-500"
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="stock" className="text-slate-300 block mb-1.5 text-xs font-bold">الكمية الابتدائية</Label>
                  <Input
                    id="stock"
                    type="number"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    placeholder="0"
                    className="bg-[#0f172a] border-slate-700 text-white placeholder-slate-500 focus:border-indigo-500"
                    disabled={loading}
                  />
                </div>
                <div></div>
              </div>

              <div>
                <Label htmlFor="sku" className="text-slate-300 block mb-1.5 text-xs font-bold">رقم الكود / الباركود</Label>
                <div className="flex gap-2">
                  <Input
                    id="sku"
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    placeholder="امسح بالليزر أو توليد تلقائي"
                    className="flex-1 font-mono bg-[#0f172a] border-slate-700 text-white placeholder-slate-500 focus:border-indigo-500"
                    disabled={loading}
                  />
                  <Button type="button" variant="outline" className="border-slate-700 hover:bg-slate-800 text-slate-300" onClick={generateBarcode} disabled={loading} title="توليد باركود تلقائي">
                    <Barcode className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div>
                <Label htmlFor="category" className="text-slate-300 block mb-1.5 text-xs font-bold">الفئة الرئيسية</Label>
                <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })} disabled={loading}>
                  <SelectTrigger className="bg-[#0f172a] border-slate-700 text-slate-200">
                    <SelectValue placeholder="اختر الفئة المستهدفة" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#0f172a] border-slate-800 text-slate-200">
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.name} className="hover:bg-slate-800 focus:bg-slate-800">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: category.color }}
                          />
                          {category.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-2 pt-4 border-t border-slate-800">
                <Button type="submit" className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold" disabled={loading}>
                  {loading ? <Loader2 className="w-4 h-4 ml-2 animate-spin" /> : null}
                  {editingProduct ? "تحديث البيانات" : "حفظ المنتج الجديد"}
                </Button>
                <Button type="button" variant="outline" className="border-slate-700 hover:bg-slate-800 text-slate-300" onClick={() => setIsDialogOpen(false)} disabled={loading}>
                  إلغاء
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Category Management */}
      <CategoryManagement
        categories={categories}
        onCategoriesUpdate={setCategories}
      />

      {/* Search Bar */}
      <Card className="bg-[#1e293b] border-slate-800 shadow-md">
        <CardContent className="pt-4 pb-4">
          <div className="relative">
            <Search className="absolute right-3 top-3 w-4 h-4 text-slate-500" />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ابحث باسم المنتج، الفئة أو كود الباركود الفعلي..."
              className="pr-10 bg-[#0f172a] border-slate-700 text-slate-200 placeholder-slate-500 focus:border-indigo-500"
              disabled={loading}
            />
          </div>
        </CardContent>
      </Card>

      {/* Loading State */}
      {loading && products.length === 0 && (
        <Card className="bg-[#1e293b] border-slate-800">
          <CardContent className="text-center py-16">
            <Loader2 className="w-12 h-12 text-slate-600 mx-auto mb-3 animate-spin" />
            <p className="text-slate-400 text-sm">جاري تحميل المنتجات...</p>
          </CardContent>
        </Card>
      )}

      {/* Products Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredProducts.map((product) => (
          <Card key={product._id} className="bg-[#1e293b] border-slate-800 hover:border-slate-700 transition-all duration-200 shadow-lg flex flex-col justify-between">
            <CardHeader className="pb-2 pt-4">
              <div className="flex justify-between items-start gap-2">
                <CardTitle className="text-base font-bold text-white line-clamp-2">{product.name}</CardTitle>
                {product.category && (
                  <Badge
                    variant="secondary"
                    className="text-[10px] text-white border-0 px-2 py-0.5 rounded-md font-medium shrink-0"
                    style={{ backgroundColor: getCategoryColor(product.category) }}
                  >
                    {product.category}
                  </Badge>
                )}
              </div>
            </CardHeader>

            <CardContent className="space-y-2.5 pb-4">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">سعر البيع:</span>
                <span className="font-extrabold text-base text-indigo-400 font-mono">{product.salePrice.toLocaleString()} ج.م</span>
              </div>

              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">سعر الجملة:</span>
                <span className="font-extrabold text-base text-emerald-400 font-mono">{product.wholesalePrice.toLocaleString()} ج.م</span>
              </div>

              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">رصيد المخزن:</span>
                {product.stock === 0 ? (
                  <Badge className="bg-rose-500/10 text-rose-400 border border-rose-500/20 text-xs font-mono">
                    منتهي تماماً
                  </Badge>
                ) : product.stock <= 10 ? (
                  <Badge className="bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-mono">
                    وشك النفاد: {product.stock}
                  </Badge>
                ) : (
                  <Badge className="bg-slate-800 text-emerald-400 border border-slate-700 text-xs font-mono">
                    {product.stock} قطعة
                  </Badge>
                )}
              </div>

              {product.sku && (
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">الكود:</span>
                  <span className="text-[11px] font-mono bg-[#0f172a] border border-slate-800 text-slate-400 px-2 py-0.5 rounded">
                    {product.sku}
                  </span>
                </div>
              )}

              <div className="flex gap-2 pt-2 border-t border-slate-800/60">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleEdit(product)}
                  className="flex-1 border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white text-xs h-8"
                  disabled={loading}
                >
                  <Edit className="w-3 h-3 ml-1 text-slate-400" />
                  تعديل
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 h-8 w-8 p-0"
                  onClick={() => handleDelete(product._id)}
                  disabled={loading}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {filteredProducts.length === 0 && !loading && (
        <Card className="bg-[#1e293b] border-slate-800">
          <CardContent className="text-center py-16">
            <Package className="w-12 h-12 text-slate-600 mx-auto mb-3 stroke-1" />
            <p className="text-slate-400 text-sm">عذراً، لم نجد أي سلع تطابق اسم البحث أو الباركود المُدخل</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ProductManagement;

interface Category {
  id: string;
  name: string;
  description?: string;
  color: string;
}
