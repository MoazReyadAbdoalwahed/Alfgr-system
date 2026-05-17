import Product from "../models/ProductsModel.js";
import SalesInvoice from "../models/SalesModel.js";
import PurchaseInvoice from "../models/PurchaseModel.js";

export const getDashboardStats = async (req, res) => {
    try {
        // 1. حساب إجمالي المبيعات وصافي الأرباح من فواتير المبيعات
        let totalSales = 0;
        let totalProfit = 0;
        let salesCount = 0;

        const salesStats = await SalesInvoice.aggregate([
            {
                $group: {
                    _id: null,
                    totalSales: { $sum: "$totalAmount" },
                    totalProfit: { $sum: "$netProfit" },
                    count: { $sum: 1 }
                }
            }
        ]);

        if (salesStats && salesStats.length > 0) {
            totalSales = salesStats[0].totalSales || 0;
            totalProfit = salesStats[0].totalProfit || 0;
            salesCount = salesStats[0].count || 0;
        }

        // 2. حساب إجمالي المصاريف والمشتريات من فواتير التوريد
        let totalPurchases = 0;
        let purchasesCount = 0;

        const purchaseStats = await PurchaseInvoice.aggregate([
            {
                $group: {
                    _id: null,
                    totalPurchases: { $sum: "$totalInvoiceAmount" },
                    count: { $sum: 1 }
                }
            }
        ]);

        if (purchaseStats && purchaseStats.length > 0) {
            totalPurchases = purchaseStats[0].totalPurchases || 0;
            purchasesCount = purchaseStats[0].count || 0;
        }

        // 3. جلب الأصناف النواقص في المخزن (الكمية أقل من 5 قطع)
        const lowStockProducts = await Product.find({ stock: { $lt: 5 } })
            .select("name stock sku category")
            .limit(10);

        // 4. جلب إجمالي عدد المنتجات وحجم البضاعة الكلي
        let totalProductsCount = 0;
        let totalStockPieces = 0;

        const inventoryStats = await Product.aggregate([
            {
                $group: {
                    _id: null,
                    totalProductsCount: { $sum: 1 },
                    totalStockPieces: { $sum: "$stock" }
                }
            }
        ]);

        if (inventoryStats && inventoryStats.length > 0) {
            totalProductsCount = inventoryStats[0].totalProductsCount || 0;
            totalStockPieces = inventoryStats[0].totalStockPieces || 0;
        } else {
            // حل بديل سريع في حال لم يعمل الـ Aggregate على جدول المنتجات مباشرة
            totalProductsCount = await Product.countDocuments({});
        }

        // إرسال البيانات بشكل آمن ومضمون 100% للـ Frontend دون اختفاء
        return res.status(200).json({
            summary: {
                totalSales,          // إجمالي الدخل من المبيعات
                totalProfit,         // صافي أرباح المحل الحقيقية
                totalPurchases,      // إجمالي المبالغ المدفوعة للموردين
                salesCount,          // عدد فواتير البيع الصادرة
                purchasesCount,      // عدد فواتير الشراء المستلمة
                totalProductsCount,  // عدد الأصناف المختلفة في الكتالوج
                totalStockPieces     // إجمالي عدد القطع المتاحة ع الرفوف حالياً
            },
            lowStockWarnings: lowStockProducts || []
        });

    } catch (error) {
        return res.status(500).json({
            message: "حدث خطأ أثناء تجميع تقارير الـ Dashboard",
            error: error.message
        });
    }
};