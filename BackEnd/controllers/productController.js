import Product from "../models/ProductsModel.js";
import PurchaseInvoice from "../models/PurchaseModel.js";

// 1. إضافة منتج جديد وربطه بالفئة ديناميكياً عبر الـ ID
const addProduct = async (req, res) => {
    try {
        // الـ category هنا ستستقبل الـ ID المرسل من قائمة الاختيارات في الـ Frontend
        const { name, wholesalePrice = 0, purchasePrice = 0, salePrice = 0, stock, sku, category, initialStock } = req.body;

        // التحقق من عدم تكرار الباركود
        if (sku) {
            const existingProduct = await Product.findOne({ sku });
            if (existingProduct) {
                return res.status(400).json({
                    message: "عذراً، رقم الباركود هذا مسجل مسبقاً لمنتج آخر!"
                });
            }
        }

        // تحديد الكمية الابتدائية للمخزن
        const initialStockNum = typeof initialStock !== "undefined" ? Number(initialStock) : (typeof stock !== "undefined" ? Number(stock) : 0);

        // إنشاء المنتج الجديد (حيث يحتوي حقل category على الـ ObjectId الخاص بالفئة أو null)
        const newProduct = new Product({
            name,
            wholesalePrice: Number(wholesalePrice),
            purchasePrice: Number(purchasePrice),
            salePrice: Number(salePrice),
            stock: initialStockNum,
            sku,
            category: category || null
        });

        await newProduct.save();

        // جلب بيانات الفئة (populate) فوراً للمنتج الجديد لكي يعود للـ Redux بكامل تفاصيله
        const populatedProduct = await Product.findById(newProduct._id).populate("category", "name color description");

        // إنشاء فاتورة توريد تلقائية إن وجدت كمية ابتدائية
        let autoPurchaseInvoice = null;
        if (initialStockNum > 0) {
            try {
                const purchaseInvoiceNumber = `PUR-${Date.now()}`;
                const supplierName = "نظام - إضافة أولية";
                const receivedDate = new Date();

                const item = {
                    productId: newProduct._id,
                    name: newProduct.name,
                    barcode: newProduct.sku,
                    quantityReceived: initialStockNum,
                    purchasePrice: Number(purchasePrice) || 0,
                    suggestedSalePrice: Number(salePrice) || 0,
                    suggestedWholesalePrice: Number(wholesalePrice) || 0
                };

                const totalInvoiceAmount = (item.purchasePrice || 0) * Number(item.quantityReceived);

                const purchaseDoc = new PurchaseInvoice({
                    purchaseInvoiceNumber,
                    supplierName,
                    receivedDate,
                    items: [item],
                    totalInvoiceAmount
                });

                autoPurchaseInvoice = await purchaseDoc.save();
            } catch (innerErr) {
                console.error("Failed to create automatic purchase invoice:", innerErr);
            }
        }

        res.status(201).json({
            message: "تم حفظ المنتج الجديد في المستودع بنجاح 🎉",
            product: populatedProduct, // نرسل المنتج بعد عمل الـ populate
            autoPurchaseInvoice
        });

    } catch (error) {
        res.status(500).json({ message: "حدث خطأ في الخادم المحلي", error: error.message });
    }
};

// 2. جلب جميع المنتجات مع عمل Populate للفئة الديناميكية (مهم جداً لربط الفلاتر والبادجات)
const getAllProducts = async (req, res) => {
    try {
        // قمنا بإضافة .populate("category") لدمج كائن الفئة (الاسم واللون والوصف) تلقائياً
        const products = await Product.find({})
            .populate("category", "name color description")
            .sort({ createdAt: -1 });

        res.status(200).json(products);
    } catch (error) {
        res.status(500).json({ message: "فشل جلب المنتجات من المخزن", error: error.message });
    }
};

// 3. جلب منتج واحد محدد عبر الـ ID مضافاً إليه الفئة الخاصة به
const getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id).populate("category", "name color description");
        if (!product) {
            return res.status(404).json({ message: "المنتج غير موجود!" });
        }
        res.status(200).json(product);
    } catch (error) {
        res.status(500).json({ message: "خطأ في البحث عن المنتج", error: error.message });
    }
};

// 4. تحديث بيانات المنتج وضمان إرجاع البيانات المحدثة بالفئة الجديدة
const updateProduct = async (req, res) => {
    try {
        const { name, wholesalePrice, salePrice, purchasePrice, sku, category } = req.body;

        const updateData = {
            name,
            wholesalePrice,
            salePrice,
            purchasePrice,
            sku,
            category: category || null // استقبال الـ ID الجديد للفئة المعدلة
        };

        // نستخدم .populate("category") مع التحديث ليعود كائن المنتج مكتملاً إلى الفرونت إند فوراً
        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        ).populate("category", "name color description");

        if (!updatedProduct) {
            return res.status(404).json({ message: "لم يتم العثور على المنتج لتعديله" });
        }

        res.status(200).json({
            message: "تم تحديث بيانات المنتج بنجاح 👍",
            product: updatedProduct
        });

    } catch (error) {
        // معالجة تكرار الباركود أثناء التعديل
        if (error.code === 11000) {
            return res.status(400).json({ message: "رقم الباركود (SKU) مستخدم بالفعل في منتج آخر" });
        }
        res.status(500).json({ message: "فشل تحديث بيانات المنتج", error: error.message });
    }
};

// 5. حذف منتج
const deleteProduct = async (req, res) => {
    try {
        const deletedProduct = await Product.findByIdAndDelete(req.params.id);
        if (!deletedProduct) {
            return res.status(404).json({ message: "المنتج غير موجود بالفعل" });
        }
        res.status(200).json({ message: "تم حذف المنتج من المخزن بنجاح " });
    } catch (error) {
        res.status(500).json({ message: "فشل حذف المنتج", error: error.message });
    }
};

export { addProduct, getAllProducts, getProductById, updateProduct, deleteProduct };