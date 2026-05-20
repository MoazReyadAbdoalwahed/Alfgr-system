import SalesInvoice from "../models/SalesModel.js";
import Product from "../models/ProductsModel.js";

// 1. دالة إتمام عملية البيع (تعديل طفيف لحساب الأرباح بدقة مع الأسعار المخصصة)
export const checkoutInvoice = async (req, res) => {
    try {
        const { items } = req.body;

        const invoiceNumber = `INV-${Date.now().toString().slice(-6)}`;

        let totalAmount = 0;
        let totalCost = 0;
        const processedItems = [];

        for (const item of items) {
            const product = await Product.findById(item.productId);

            if (!product) {
                return res.status(404).json({ message: `المنتج ${item.name} لم يعد متوفراً في النظام` });
            }

            if (product.stock < item.quantity) {
                return res.status(400).json({
                    message: `الكمية المطلوبة من (${product.name}) أكبر من المتاح في المخزن! المتاح حالياً: ${product.stock}`
                });
            }

            // خصم الكمية من المخزن
            product.stock -= item.quantity;
            await product.save();

            // تعديل ذكي: item.salePrice هنا يمثل السعر الحقيقي النشط القادم من السلة (سواء قطاعي، جملة، أو مخصص)
            const itemTotal = item.salePrice * item.quantity;

            // تكلفة المنتج الحقيقية تعتمد على سعر الشراء الفعلي المخزن في قاعدة البيانات (وليس الجملة القادم من الفرونت)
            // ملحوظة: لو عندك حقل في الموديل اسمه purchasePrice أو الـ wholesalePrice يمثل التكلفة، استخدمه هنا لتكون الأرباح دقيقة بنسبة 100%
            const itemCost = (product.purchasePrice || product.wholesalePrice || item.wholesalePrice) * item.quantity;

            totalAmount += itemTotal;
            totalCost += itemCost;

            processedItems.push({
                productId: product._id,
                name: product.name,
                quantity: item.quantity,
                salePrice: item.salePrice,
                wholesalePrice: product.wholesalePrice, // الاحتفاظ بسعر الجملة الأصلي كمرجع
                totalItemPrice: itemTotal,
                priceType: item.priceType || "sale"
            });
        }

        const netProfit = totalAmount - totalCost;

        const newInvoice = new SalesInvoice({
            invoiceNumber,
            items: processedItems,
            totalAmount,
            totalCost,
            netProfit,
            invoiceType: "sales" // تمييزها كفاتورة مبيعات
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

// 2. دالة معالجة المرتجعات الجديدة بالكامل (Return Invoice) 
export const returnInvoice = async (req, res) => {
    try {
        const { items } = req.body; // الأصناف المرجعة القادمة من الفرونت إند

        if (!items || items.length === 0) {
            return res.status(400).json({ message: "سلة المرتجعات فارغة" });
        }

        const invoiceNumber = `RET-${Date.now().toString().slice(-6)}`;
        let totalReturnAmount = 0;
        let totalReturnCost = 0;
        const processedItems = [];

        for (const item of items) {
            const product = await Product.findById(item.productId);

            if (!product) {
                return res.status(404).json({ message: `المنتج ${item.name} غير مسجل بالنظام لإرجاعه` });
            }

            // إعادة البضاعة للمخزن (زيادة الـ Stock)
            product.stock += item.quantity;
            await product.save();

            // السعر المالي الذي سيرد للزبون بناءً على الفرونت
            const itemTotal = item.activePrice * item.quantity;
            const itemCost = (product.purchasePrice || product.wholesalePrice) * item.quantity;

            totalReturnAmount += itemTotal;
            totalReturnCost += itemCost;

            processedItems.push({
                productId: product._id,
                name: product.name,
                quantity: item.quantity,
                salePrice: item.activePrice, // السعر الذي تم الرد على أساسه
                totalItemPrice: itemTotal
            });
        }

        // المرتجع يقلل من صافي ربح المعرض، لذا يتم حساب الصافي هنا بالسالب أو كقيمة مرجعة لخصمها من التقارير
        const netProfitEffect = totalReturnAmount - totalReturnCost;

        const newReturnInvoice = new SalesInvoice({
            invoiceNumber,
            items: processedItems,
            totalAmount: totalReturnAmount, // المبلغ المخصوم من الدرج للزبون
            totalCost: totalReturnCost,
            netProfit: -netProfitEffect, // تأثير بالسالب على الأرباح العامة
            invoiceType: "return" // تمييزها في قاعدة البيانات كـ "مرتجع"
        });

        await newReturnInvoice.save();

        res.status(201).json({
            message: "تم تسجيل فاتورة المرتجع بنجاح وإعادة السلع للمخزن ↩️",
            invoice: newReturnInvoice
        });

    } catch (error) {
        res.status(500).json({ message: "حدث خطأ أثناء معالجة عملية المرتجع", error: error.message });
    }
};

// 3. جلب جميع الفواتير (مبيعات ومرتجعات)
export const getAllSalesInvoices = async (req, res) => {
    try {
        const invoices = await SalesInvoice.find().sort({ createdAt: -1 });
        res.status(200).json(invoices);
    } catch (error) {
        res.status(500).json({ message: "حدث خطأ أثناء جلب الفواتير", error: error.message });
    }
};