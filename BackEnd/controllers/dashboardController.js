import Product from "../models/ProductsModel.js";
import SalesInvoice from "../models/SalesModel.js";
import PurchaseInvoice from "../models/PurchaseModel.js";

export const getDashboardStats = async (req, res) => {
    try {
        // 1. حساب إجمالي المبيعات والأرباح من فواتير المبيعات فقط (بدون المرتجعات)
        // واحسب المرتجعات بشكل منفصل وطرحها من المبيعات والأرباح
        let totalSales = 0;
        let totalProfit = 0;
        let salesCount = 0;
        let returnsAmount = 0;
        let returnsCount = 0;
        let returnsProfit = 0; // ✅ متغير جديد لتتبع أرباح المرتجعات

        const salesStats = await SalesInvoice.aggregate([
            {
                $facet: {
                    sales: [
                        { $match: { invoiceType: "sales" } },
                        {
                            $group: {
                                _id: null,
                                totalSales: { $sum: "$totalAmount" },
                                totalProfit: { $sum: "$netProfit" },
                                count: { $sum: 1 }
                            }
                        }
                    ],
                    returns: [
                        { $match: { invoiceType: "return" } },
                        {
                            $group: {
                                _id: null,
                                returnsAmount: { $sum: "$totalAmount" },
                                count: { $sum: 1 },
                                returnsProfit: { $sum: "$netProfit" } // ✅ جلب أرباح المرتجعات من الـ DB
                            }
                        }
                    ]
                }
            }
        ]);

        if (salesStats && salesStats.length > 0) {
            // معالجة المبيعات
            if (salesStats[0].sales && salesStats[0].sales.length > 0) {
                totalSales = salesStats[0].sales[0].totalSales || 0;
                totalProfit = salesStats[0].sales[0].totalProfit || 0;
                salesCount = salesStats[0].sales[0].count || 0;
            }

            // معالجة المرتجعات
            if (salesStats[0].returns && salesStats[0].returns.length > 0) {
                returnsAmount = salesStats[0].returns[0].returnsAmount || 0;
                returnsCount = salesStats[0].returns[0].count || 0;
                returnsProfit = salesStats[0].returns[0].returnsProfit || 0; // ✅ استخراج أرباح المرتجعات
            }
        }

        // خصم المرتجعات من إجمالي المبيعات والأرباح
        // Math.max(0, ...) لضمان عدم ظهور قيم سالبة أو غير منطقية في حالة مرتجعات بدون مبيعات
        const netSalesAfterReturns = Math.max(0, parseFloat((totalSales - returnsAmount).toFixed(2)));
        const netSalesCountAfterReturns = Math.max(0, salesCount - returnsCount);

        // ✅ خصم أرباح المرتجعات من صافي الأرباح الكلي مع ضمان عدم السلبية والتقريب
        const netProfitAfterReturns = Math.max(0, parseFloat((totalProfit - Math.abs(returnsProfit)).toFixed(2)));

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

        // 3. جلب الأصناف النواقص في المخزن (الكمية أقل من 5 قطع) مع جلب اسم الفئة الديناميكية
        const lowStockProducts = await Product.find({ stock: { $lt: 5 } })
            .select("name stock sku category")
            .populate("category", "name color") // عمل جلب ديناميكي لاسم ولون الفئة من جدول الفئات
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
            totalProductsCount = await Product.countDocuments({});
        }

        // 5. ميزة إضافية للـ Dashboard: حساب توزيع المنتجات والمخزون على الفئات ديناميكياً
        const categoryDistribution = await Product.aggregate([
            {
                // تجميع المنتجات بناءً على الـ ID الخاص بالفئة
                $group: {
                    _id: "$category",
                    productsCount: { $sum: 1 },
                    stockPieces: { $sum: "$stock" }
                }
            },
            {
                // ربط النتيجة بجدول الفئات الفعلي لجلب الاسم واللون المخصص من الـ backend
                $lookup: {
                    from: "categories", // تأكد أن هذا هو اسم الكولكشن في قاعدة البيانات (غالباً يكون جمع وصغير)
                    localField: "_id",
                    foreignField: "_id",
                    as: "categoryDetails"
                }
            },
            {
                $unwind: {
                    path: "$categoryDetails",
                    preserveNullAndEmptyArrays: true // للحفاظ على المنتجات التي ليس لها فئة مسجلة
                }
            },
            {
                $project: {
                    _id: 1,
                    productsCount: 1,
                    stockPieces: 1,
                    categoryName: { $ifNull: ["$categoryDetails.name", "غير مصنف"] },
                    categoryColor: { $ifNull: ["$categoryDetails.color", "#6B7280"] }
                }
            }
        ]);

        // إرسال البيانات المجمعة بشكل آمن للـ Frontend
        return res.status(200).json({
            summary: {
                totalSales: netSalesAfterReturns,       // إجمالي الدخل من المبيعات بعد خصم المرتجعات
                totalProfit: netProfitAfterReturns,      // ✅ صافي أرباح المحل الحقيقية بعد خصم أرباح المرتجعات
                totalPurchases,                          // إجمالي المبالغ المدفوعة للموردين
                salesCount: netSalesCountAfterReturns,  // عدد فواتير البيع الصادرة بعد خصم عدد المرتجعات
                purchasesCount,                          // عدد فواتير الشراء المستلمة
                totalProductsCount,                     // عدد الأصناف المختلفة في الكتالوج
                totalStockPieces,                       // إجمالي عدد القطع المتاحة ع الرفوف حالياً
                returnsAmount,                          // مبلغ المرتجعات للمرجعية
                returnsCount,                           // عدد فواتير المرتجعات للمرجعية
                returnsProfit: Math.abs(returnsProfit)  // ✅ مبلغ الأرباح المخصومة بسبب المرتجعات للمرجعية
            },
            categoryStats: categoryDistribution || [], // توزيع إحصائيات الفئات الديناميكية للـ Charts
            lowStockWarnings: lowStockProducts || []
        });

    } catch (error) {
        return res.status(500).json({
            message: "حدث خطأ أثناء تجميع تقارير الـ Dashboard الديناميكية",
            error: error.message
        });
    }
};