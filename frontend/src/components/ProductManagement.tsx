import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Package, Plus, Search, Edit, Trash2, Barcode, Loader2, Layers } from "lucide-react";
import ProductLabelModal from "./ProductLabelModal";
import { useToast } from "@/hooks/use-toast";
import { useAppDispatch, useAppSelector } from "../../Store/Hooks";
import { fetchAllProducts, addProduct, updateProduct, deleteProduct, clearError } from "../../Store/product/Productsactions";
import { selectAllProducts, selectProductsLoading, selectProductsError } from "../../Store/product/ProductsSelectors";
import {
  fetchAllCategories,
  addCategory,
  updateCategory,
  deleteCategory,
  clearError as clearCategoryError,
} from "../../Store/category/Categoryactions";
import { selectAllCategories, selectCategoriesLoading, selectCategoriesError } from "../../Store/category/CategorySelectors";
import { selectAllPurchaseInvoices } from "../../Store/Purchases/PurchesesSelector";
import CategoryManagement from "./CategoryManagement";
import type { Product, ProductInput } from "../../Store/product/thunk/thunkGetProducts";

const ProductManagement = () => {
  // ──── Redux State (المنتجات) ────
  const dispatch = useAppDispatch();
  const products = useAppSelector(selectAllProducts);
  const loading = useAppSelector(selectProductsLoading);
  const error = useAppSelector(selectProductsError);

  // ──── Redux State (الفئات) ────
  const categories = useAppSelector(selectAllCategories);
  const categoriesLoading = useAppSelector(selectCategoriesLoading);
  const categoriesError = useAppSelector(selectCategoriesError);
  const purchaseInvoices = useAppSelector(selectAllPurchaseInvoices);
  const suppliers = Array.from(new Set(purchaseInvoices.map((inv) => inv.supplierName))).filter(Boolean);

  // ──── Local State: البحث والفلترة ────
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null); // category ID

  // ──── Local State: نموذج إضافة/تعديل المنتج ────
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    salePrice: "",
    purchasePrice: "",
    wholesalePrice: "",
    stock: "0",
    sku: "",
    category: "", // سيخزن الـ ID الخاص بالفئة دائماً
    supplierName: "",
    supplierInvoiceNumber: ""
  });

  const { toast } = useToast();

  // ──── Effects ────
  useEffect(() => {
    dispatch(fetchAllProducts());
    dispatch(fetchAllCategories());
  }, [dispatch]);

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

  useEffect(() => {
    if (categoriesError) {
      toast({
        title: "خطأ",
        description: categoriesError,
        variant: "destructive"
      });
      dispatch(clearCategoryError());
    }
  }, [categoriesError, dispatch, toast]);

  // ──── Helper Functions ────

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

    if (editingProduct) {
      const updateData: Partial<ProductInput> = {
        name: formData.name,
        salePrice: parseFloat(formData.salePrice),
        purchasePrice: parseFloat(formData.purchasePrice) || 0,
        wholesalePrice: parseFloat(formData.wholesalePrice) || 0,
        sku: formData.sku,
        category: formData.category || undefined
      };

      dispatch(updateProduct({
        id: editingProduct._id,
        data: updateData
      }));
      toast({
        title: "تم تحديث المنتج",
        description: `تم تعديل بيانات ${formData.name} بنجاح`,
      });
    } else {
      const newProduct: ProductInput = {
        name: formData.name,
        salePrice: parseFloat(formData.salePrice),
        purchasePrice: parseFloat(formData.purchasePrice) || 0,
        wholesalePrice: parseFloat(formData.wholesalePrice) || 0,
        sku: formData.sku,
        category: formData.category || undefined,
        stock: 0,
        initialStock: parseInt(formData.stock) || 0
      };

      dispatch(addProduct(newProduct));
      toast({
        title: "تم إضافة المنتج",
        description: `تم إدراج ${formData.name} في المخزن بنجاح`,
      });
    }

    setIsDialogOpen(false);
    setEditingProduct(null);
    setFormData({ name: "", salePrice: "", purchasePrice: "", wholesalePrice: "", stock: "0", sku: "", category: "", supplierName: "", supplierInvoiceNumber: "" });
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);

    const catId = product.category && typeof product.category === 'object'
      ? (product.category as any)._id
      : product.category || "";

    setFormData({
      name: product.name,
      salePrice: product.salePrice.toString(),
      purchasePrice: product.purchasePrice?.toString() || "",
      wholesalePrice: product.wholesalePrice?.toString() || "",
      stock: product.stock.toString(),
      sku: product.sku || "",
      category: catId,
      supplierName: "",
      supplierInvoiceNumber: ""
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

  const handleCategorySelect = (categoryId: string) => {
    if (selectedCategory === categoryId) {
      setSelectedCategory(null);
    } else {
      setSelectedCategory(categoryId);
    }
  };

  // ──── Computed Values ────

  const getProductCategoryId = (productCategory: any): string => {
    if (!productCategory) return "";
    if (typeof productCategory === "object") return productCategory._id || "";
    return productCategory;
  };

  const getProductCategoryName = (productCategory: any): string => {
    if (!productCategory) return "بدون فئة";
    if (typeof productCategory === "object") return productCategory.name || "بدون فئة";

    const found = categories.find(c => c._id === productCategory);
    return found ? found.name : "بدون فئة";
  };

  const getProductCategoryColor = (productCategory: any): string => {
    if (productCategory && typeof productCategory === "object") return productCategory.color || "#6B7280";

    const found = categories.find(c => c._id === productCategory);
    return found ? found.color : "#6B7280";
  };

  const filteredProducts = products.filter(product => {
    const categoryName = getProductCategoryName(product.category);
    const categoryId = getProductCategoryId(product.category);

    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      categoryName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (product.sku && product.sku.includes(searchTerm));

    const matchesCategory = selectedCategory ? categoryId === selectedCategory : true;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6 text-slate-100" dir="rtl">

      {/* 1️⃣ الشريط العلوي */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">إدارة المنتجات والمخزون</h2>
          <p className="text-xs text-slate-400 mt-0.5">تعديل، إضافة وحذف السلع في قاعدة البيانات</p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button
              className="bg-indigo-600 text-white font-semibold shadow-lg shadow-indigo-900/30 hover:bg-indigo-700 hover:text-white transition-all duration-200"
              disabled={loading}
              onClick={() => {
                setEditingProduct(null);
                setFormData({ name: "", salePrice: "", purchasePrice: "", wholesalePrice: "", stock: "0", sku: "", category: "", supplierName: "", supplierInvoiceNumber: "" });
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
              <DialogDescription className="sr-only">
                {editingProduct ? "تعديل بيانات المنتج" : "إضافة منتج جديد إلى المخزن"}
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4 pt-2">
              <div>
                <Label htmlFor="name" className="text-slate-300 block mb-1.5 text-xs font-bold">
                  اسم المنتج *
                </Label>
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

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="supplier" className="text-slate-300 block mb-1.5 text-xs font-bold">
                    الشركة الموردة
                  </Label>
                  <Select
                    value={formData.supplierName}
                    onValueChange={(value) => setFormData({ ...formData, supplierName: value })}
                    disabled={loading || suppliers.length === 0}
                  >
                    <SelectTrigger className="bg-[#0D1527] border-slate-700 text-slate-200">
                      <SelectValue placeholder={suppliers.length === 0 ? "لا يوجد موردين مسجلين" : "اختر الشركة الموردة"} />
                    </SelectTrigger>
                    <SelectContent className="bg-[#0D1527] border-slate-800 text-slate-200">
                      {suppliers.map((s: string) => (
                        <SelectItem key={s} value={s} className="hover:bg-slate-800 focus:bg-slate-800">
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="supplierInvoiceNumber" className="text-slate-300 block mb-1.5 text-xs font-bold">
                    رقم فاتورة المورد
                  </Label>
                  <Input
                    id="supplierInvoiceNumber"
                    value={formData.supplierInvoiceNumber}
                    onChange={(e) => setFormData({ ...formData, supplierInvoiceNumber: e.target.value })}
                    placeholder="مثال: PUR-9902"
                    className="bg-[#0D1527] border-slate-700 text-white placeholder-slate-500 focus:border-indigo-500"
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="purchasePrice" className="text-slate-300 block mb-1.5 text-xs font-bold">
                    سعر الشراء (ج.م)
                  </Label>
                  <Input
                    id="purchasePrice"
                    type="number"
                    step="0.01"
                    value={formData.purchasePrice}
                    onChange={(e) => setFormData({ ...formData, purchasePrice: e.target.value })}
                    placeholder="0.00"
                    className="bg-[#0f172a] border-slate-700 text-white placeholder-slate-500 focus:border-indigo-500"
                    disabled={loading}
                  />
                </div>

                <div>
                  <Label htmlFor="salePrice" className="text-slate-300 block mb-1.5 text-xs font-bold">
                    سعر البيع القطاعي (ج.م) *
                  </Label>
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
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="wholesalePrice" className="text-slate-300 block mb-1.5 text-xs font-bold">
                    سعر الجملة (ج.م)
                  </Label>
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
                <div>
                  <Label htmlFor="stock" className="text-slate-300 block mb-1.5 text-xs font-bold">
                    الكمية الابتدائية
                  </Label>
                  <Input
                    id="stock"
                    type="number"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    placeholder="0"
                    className="bg-[#0f172a] border-slate-700 text-white placeholder-slate-500 focus:border-indigo-500"
                    disabled={loading || !!editingProduct}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="sku" className="text-slate-300 block mb-1.5 text-xs font-bold">
                  رقم الكود / الباركود
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="sku"
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    placeholder="امسح بالليزر أو توليد تلقائي"
                    className="flex-1 font-mono bg-[#0f172a] border-slate-700 text-white placeholder-slate-500 focus:border-indigo-500"
                    disabled={loading}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    className="border-slate-700 bg-[#0f172a] text-slate-300 hover:bg-slate-800 hover:text-white transition-all"
                    onClick={generateBarcode}
                    disabled={loading}
                    title="توليد باركود تلقائي"
                  >
                    <Barcode className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div>
                <Label htmlFor="category" className="text-slate-300 block mb-1.5 text-xs font-bold">
                  الفئة الرئيسية
                </Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => setFormData({ ...formData, category: value })}
                  disabled={loading || categoriesLoading}
                >
                  <SelectTrigger className="bg-[#0f172a] border-slate-700 text-slate-200">
                    <SelectValue placeholder="اختر الفئة المستهدفة" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#0f172a] border-slate-800 text-slate-200">
                    {categories.map((category) => (
                      <SelectItem
                        key={category._id}
                        value={category._id}
                        className="hover:bg-slate-800 focus:bg-slate-800"
                      >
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
                <Button
                  type="submit"
                  className="flex-1 bg-emerald-600 text-white font-bold hover:bg-emerald-700 hover:text-white"
                  disabled={loading}
                >
                  {loading && <Loader2 className="w-4 h-4 ml-2 animate-spin" />}
                  {editingProduct ? "تحديث البيانات" : "حفظ المنتج الجديد"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="border-slate-700 bg-white text-black hover:bg-slate-800 hover:text-white font-medium"
                  onClick={() => setIsDialogOpen(false)}
                  disabled={loading}
                >
                  إلغاء
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* 2️⃣ شريط الفلترة السريعة حسب الفئات */}
      <div className="flex flex-wrap gap-2 items-center bg-[#1e293b] p-3 rounded-xl border border-slate-800">
        <span className="text-xs font-bold text-slate-400 flex items-center gap-1 ml-2">
          <Layers className="w-3.5 h-3.5 text-indigo-400" />
          فلترة سريعة:
        </span>

        <Button
          size="sm"
          variant={selectedCategory === null ? "default" : "outline"}
          className={`text-xs font-semibold h-8 transition-all ${selectedCategory === null
            ? "bg-indigo-600 hover:bg-indigo-700 text-white"
            : "bg-white text-black border-slate-300 hover:bg-slate-800 hover:text-white"
            }`}
          onClick={() => setSelectedCategory(null)}
        >
          عرض الكل ({products.length})
        </Button>

        {categories.map((cat) => {
          const isSelected = selectedCategory === cat._id;
          const count = products.filter(p => getProductCategoryId(p.category) === cat._id).length;

          return (
            <Button
              key={cat._id}
              size="sm"
              variant={isSelected ? "default" : "outline"}
              style={isSelected ? { backgroundColor: cat.color, color: "#fff" } : {}}
              className={`text-xs font-semibold h-8 transition-all ${!isSelected
                ? "bg-white text-black border-slate-300 hover:bg-slate-800 hover:text-white"
                : "hover:opacity-90 text-white"
                }`}
              onClick={() => handleCategorySelect(cat._id)}
            >
              <div
                className="w-2 h-2 rounded-full ml-1.5 shrink-0"
                style={{ backgroundColor: isSelected ? "#fff" : cat.color }}
              />
              {cat.name}
              <span className={`mr-1 text-[10px] ${isSelected ? "text-white/80" : "text-slate-500"}`}>
                ({count})
              </span>
            </Button>
          );
        })}
      </div>

      {/* 3️⃣ مكون إدارة الفئات */}
      <CategoryManagement
        categories={categories.map((c) => ({
          id: c._id,
          name: c.name,
          description: c.description,
          color: c.color,
        }))}
        onCategoriesUpdate={(updated) => {
          const currentById = new Map(categories.map((c) => [c._id, c]));
          const updatedById = new Set(updated.map((u) => u.id));

          categories.forEach((c) => {
            if (!updatedById.has(c._id)) {
              dispatch(deleteCategory(c._id));
            }
          });

          updated.forEach((u) => {
            const existing = currentById.get(u.id);
            if (!existing) {
              dispatch(
                addCategory({
                  name: u.name,
                  description: u.description,
                  color: u.color,
                })
              );
            } else {
              dispatch(
                updateCategory({
                  id: existing._id,
                  data: {
                    name: u.name,
                    description: u.description,
                    color: u.color,
                  },
                })
              );
            }
          });
        }}
      />

      {/* 4️⃣ شريط البحث */}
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

      {/* 5️⃣ حالة التحميل */}
      {loading && products.length === 0 && (
        <Card className="bg-[#1e293b] border-slate-800">
          <CardContent className="text-center py-16">
            <Loader2 className="w-12 h-12 text-slate-600 mx-auto mb-3 animate-spin" />
            <p className="text-slate-400 text-sm">جاري تحميل المنتجات...</p>
          </CardContent>
        </Card>
      )}

      {/* 6️⃣ شبكة عرض المنتجات */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredProducts.map((product) => (
          <Card
            key={product._id}
            className="bg-[#1e293b] border-slate-800 hover:border-slate-700 transition-all duration-200 shadow-lg flex flex-col justify-between"
          >
            <CardHeader className="pb-2 pt-4">
              <div className="flex justify-between items-start gap-2">
                <CardTitle className="text-base font-bold text-white line-clamp-2">
                  {product.name}
                </CardTitle>
                {product.category && (
                  <Badge
                    variant="secondary"
                    className="text-[10px] text-white border-0 px-2 py-0.5 rounded-md font-medium shrink-0"
                    style={{ backgroundColor: getProductCategoryColor(product.category) }}
                  >
                    {getProductCategoryName(product.category)}
                  </Badge>
                )}
              </div>
            </CardHeader>

            <CardContent className="space-y-2.5 pb-4">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">سعر البيع:</span>
                <span className="font-extrabold text-base text-indigo-400 font-mono">
                  {product.salePrice.toLocaleString()} ج.م
                </span>
              </div>

              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">سعر الشراء:</span>
                <span className="font-extrabold text-base text-emerald-400 font-mono">
                  {(product.purchasePrice || 0).toLocaleString()} ج.م
                </span>
              </div>

              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">سعر الجملة:</span>
                <span className="font-extrabold text-base text-emerald-400 font-mono">
                  {product.wholesalePrice.toLocaleString()} ج.م
                </span>
              </div>

              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">رصيد المخزن:</span>
                {product.stock === 0 ? (
                  <Badge className="bg-red-500/10 text-red-400 border border-red-500/20 text-xs font-mono font-bold">
                    نفذت الكمية
                  </Badge>
                ) : product.stock === 1 ? (
                  <Badge className="bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-mono font-bold animate-pulse">
                    وشك النفاذ : قطعة واحدة
                  </Badge>
                ) : (
                  <Badge className="bg-teal-500/10 text-teal-400 border border-teal-500/20 text-xs font-mono">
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

              <div className="flex flex-col gap-2 pt-2 border-t border-slate-800/60 sm:flex-row sm:items-center">
                {/* تم تمرير كلاس التنسيق الموحد لزر طباعة ملصق هنا مباشرة */}
                <ProductLabelModal
                  product={product}
                  className="flex-1 bg-white text-black border border-slate-300 hover:bg-slate-800 hover:text-white font-semibold text-xs h-8 transition-all"
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleEdit(product)}
                  className="flex-1 bg-white text-black border-slate-300 hover:bg-slate-800 hover:text-white font-semibold text-xs h-8 transition-all"
                  disabled={loading}
                >
                  <Edit className="w-3 h-3 ml-1 text-slate-500 group-hover:text-white" />
                  تعديل
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 h-8 w-8 p-0 transition-all"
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

      {/* 7️⃣ حالة البحث الفارغة */}
      {filteredProducts.length === 0 && !loading && (
        <Card className="bg-[#1e293b] border-slate-800">
          <CardContent className="text-center py-16">
            <Package className="w-12 h-12 text-slate-600 mx-auto mb-3 stroke-1" />
            <p className="text-slate-400 text-sm">
              عذراً، لم نجد أي سلع تطابق اسم البحث أو الفئة المحددة
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ProductManagement;