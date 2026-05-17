import Product from "../models/ProductsModel.js";


const addProduct = async (req, res) => {

    try {
        const { name, wholesalePrice, salePrice, stock, sku, category } = req.body;

        // التحقق من عدم تكرار اسم المنتج أو الباركود
        if (sku) {
            const existingProduct = await Product.findOne({ sku });
            if (existingProduct) {
                return res.status(400).json({
                    message: "عذراً، رقم الباركود هذا مسجل مسبقاً لمنتج آخر!"
                });
            }
        }

        const newProduct = new Product({
            name,
            wholesalePrice,
            salePrice,
            stock,
            sku,
            category
        });

        await newProduct.save();
        res.status(201).json({
            message: "تم حفظ المنتج الجديد في المستودع بنجاح 🎉",
            product: newProduct
        });

    } catch (error) {
        res.status(500).json({ message: "حدث خطأ في الخادم المحلي", error: error.message });
    }
};

// 2. جلب جميع المنتجات مرتبة من الأحدث إلى الأقدم (تصحيح المسار)
const getAllProducts = async (req, res) => {
    try {
        const products = await Product.find({}).sort({ createdAt: -1 });
        res.status(200).json(products);
    } catch (error) {
        res.status(500).json({ message: "فشل جلب المنتجات من المخزن", error: error.message });
    }
};

// 3. جلب منتج واحد محدد عبر الـ ID
const getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ message: "المنتج غير موجود!" });
        }
        res.status(200).json(product);
    } catch (error) {
        res.status(500).json({ message: "خطأ في البحث عن المنتج", error: error.message });
    }
};

const updateProduct = async (req, res) => {
    try {
        const { name, wholesalePrice, salePrice, stock, sku, category } = req.body;

        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id,
            { name, wholesalePrice, salePrice, stock, sku, category },
            { new: true, runValidators: true } // ليعيد المنتج بعد التعديل ويتأكد من شروط الـ Schema
        );

        if (!updatedProduct) {
            return res.status(404).json({ message: "لم يتم العثور على المنتج لتعديله" });
        }

        res.status(200).json({
            message: "تم تحديث بيانات المنتج بنجاح 👍",
            product: updatedProduct
        });

    } catch (error) {
        res.status(500).json({ message: "فشل تحديث بيانات المنتج", error: error.message });
    }
}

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
}

export { addProduct, getAllProducts, getProductById, updateProduct, deleteProduct };