import PurchaseInvoice from "../models/PurchaseModel.js";
import Product from "../models/ProductsModel.js";

export const addPurchaseInvoice = async (req, res) => {
    try {
        const { purchaseInvoiceNumber, supplierName, receivedDate, items } = req.body;

        // التأكد من عدم تكرار رقم فاتورة المورد في النظام
        const existingInvoice = await PurchaseInvoice.findOne({ purchaseInvoiceNumber });
        if (existingInvoice) {
            return res.status(400).json({ message: "رقم فاتورة المورد هذا مسجل مسبقاً!" });
        }

        let totalInvoiceAmount = 0;
        const processedItems = [];

        // 👈 التعديل الشامل والمطور للمرور على الأصناف المستلمة
        for (const item of items) {
            let product = null;

            // 1. إذا تم إرسال ID حقيقي وصحيح مكوّن من 24 حرف، ابحث به أولاً
            if (item.productId && item.productId.length === 24) {
                product = await Product.findById(item.productId);
            }

            // 2. إذا لم يجد بالـ ID، ابحث فوراً عن طريق الباركود المرسل في الفاتورة
            if (!product && item.barcode) {
                product = await Product.findOne({ sku: item.barcode });
            }

            // 3. إذا لم يجد المنتج نهائياً بالـ ID ولا بالباركود، أظهر رسالة الخطأ
            if (!product) {
                return res.status(404).json({
                    message: `المنتج (${item.name}) غير معرف في النظام، يرجى إضافته أولاً في شاشة المنتجات.`
                });
            }

            // 4. زيادة كمية المخزن الحالية بالكمية الموردة الجديدة تلقائياً
            product.stock += Number(item.quantityReceived);

            // 5. تحديث أسعار البيع (قطاعي وجملة) في جدول المنتجات الأساسي بناءً على مدخلات الشاشة
            if (item.suggestedSalePrice) {
                product.salePrice = Number(item.suggestedSalePrice);
            }
            if (item.suggestedWholesalePrice) {
                product.wholesalePrice = Number(item.suggestedWholesalePrice);
            }

            // حفظ التحديثات الجديدة داخل جدول المنتج الأساسي في قاعدة البيانات
            await product.save();

            // 6. حساب إجمالي الفاتورة الحسابية للمورد (سعر الشراء × الكمية الموردة)
            const itemTotalCost = Number(item.purchasePrice) * Number(item.quantityReceived);
            totalInvoiceAmount += itemTotalCost;

            // تجهيز الصنف لحفظه داخل وثيقة الفاتورة
            processedItems.push({
                productId: product._id,
                name: product.name,
                barcode: product.sku,
                quantityReceived: Number(item.quantityReceived),
                purchasePrice: Number(item.purchasePrice),
                suggestedSalePrice: item.suggestedSalePrice ? Number(item.suggestedSalePrice) : product.salePrice,
                suggestedWholesalePrice: item.suggestedWholesalePrice ? Number(item.suggestedWholesalePrice) : product.wholesalePrice
            });
        }

        // حفظ فاتورة التوريد كاملة في جدول الـ PurchaseInvoices للرجوع إليها لاحقاً
        const newPurchaseInvoice = new PurchaseInvoice({
            purchaseInvoiceNumber,
            supplierName,
            receivedDate,
            items: processedItems,
            totalInvoiceAmount
        });

        await newPurchaseInvoice.save();

        // إرسال استجابة النجاح الخضراء للـ Thunder Client أو الـ Frontend
        res.status(201).json({
            message: "تم اعتماد الفاتورة، زيادة المخزون، وتحديث أسعار البيع بنجاح! 📦",
            invoice: newPurchaseInvoice
        });

    } catch (error) {
        res.status(500).json({ message: "حدث خطأ أثناء معالجة فاتورة التوريد", error: error.message });
    }
};

export const getAllPurchaseInvoices = async (req, res) => {
    try {
        const invoices = await PurchaseInvoice.find().sort({ createdAt: -1 });
        res.status(200).json(invoices);
    } catch (error) {
        res.status(500).json({ message: "حدث خطأ أثناء جلب الفواتير", error: error.message });
    }
};