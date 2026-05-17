import SalesInvoice from "../models/SalesModel.js";
import Product from "../models/ProductsModel.js";

export const checkoutInvoice = async (req, res) => {
    try {
        const { items } = req.body;

        // توليد رقم فاتورة تلقائي فريد
        const invoiceNumber = `INV-${Date.now().toString().slice(-6)}`;

        let totalAmount = 0;
        let totalCost = 0;
        const processedItems = [];

        // جلب المنتجات وتحديث الكميات وحساب الأرباح
        for (const item of items) {
            const product = await Product.findById(item.productId);

            if (!product) {
                return res.status(404).json({ message: `المنتج ${item.name} لم يعد متوفراً في النظام` });
            }

            // التحقق من المخزن
            if (product.stock < item.quantity) {
                return res.status(400).json({
                    message: `الكمية المطلوبة من (${product.name}) أكبر من المتاح في المخزن! المتاح حالياً: ${product.stock}`
                });
            }

            // خصم الكمية وتحديث المونجو
            product.stock -= item.quantity;
            await product.save();

            const itemTotal = product.salePrice * item.quantity;
            const itemCost = product.wholesalePrice * item.quantity;

            totalAmount += itemTotal;
            totalCost += itemCost;

            processedItems.push({
                productId: product._id,
                name: product.name,
                quantity: item.quantity,
                salePrice: product.salePrice,
                wholesalePrice: product.wholesalePrice,
                totalItemPrice: itemTotal
            });
        }

        // حساب صافي الربح
        const netProfit = totalAmount - totalCost;

        const newInvoice = new SalesInvoice({
            invoiceNumber,
            items: processedItems,
            totalAmount,
            totalCost,
            netProfit
        });

        await newInvoice.save();

        res.status(201).json({
            message: "تم تسجيل عملية البيع بنجاح وتحديث جرد المخزن 🛒",
            invoice: newInvoice
        });

    } catch (error) {
        res.status(500).json({ message: "حدث خطأ أثناء معالجة عملية البيع", error: error.message });
    }
};