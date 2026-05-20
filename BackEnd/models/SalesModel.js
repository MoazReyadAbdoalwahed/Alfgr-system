import mongoose from 'mongoose';

const SalesInvoiceSchema = new mongoose.Schema({
    invoiceNumber: {
        type: String,
        required: true,
        unique: true
    },
    // تحديد نوع الفاتورة (بيع عادية أو مرتجع بضاعة) لضبط التقارير وصافي الأرباح
    invoiceType: {
        type: String,
        enum: ["sales", "return"],
        default: "sales",
        required: true
    },
    items: [
        {
            productId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Product', // ربط الصنف بجدول المنتجات الأساسي
                required: true
            },
            name: { type: String, required: true },
            quantity: { type: Number, required: true },
            salePrice: { type: Number, required: true }, // يمثل سعر البيع في الفاتورة أو السعر المسترد في المرتجع
            wholesalePrice: { type: Number }, // جعلناه اختياريًا ليتوافق مع عمليات المرتجع بسلاسة
            totalItemPrice: { type: Number, required: true },
            priceType: { type: String, enum: ["sale", "wholesale", "custom"], default: "sale" } // نوع السعر المستخدم في البيع
        }
    ],
    totalAmount: { type: Number, required: true, default: 0 }, // إجمالي حساب الفاتورة (بيع أو مسترد)
    totalCost: { type: Number, required: true, default: 0 },   // إجمالي التكلفة (جملة)
    netProfit: { type: Number, required: true, default: 0 },   // صافي الربح (يكون بالسالب في حالة المرتجع لخصمه من إيراد اليوم)
    paymentMethod: { type: String, default: "كاش" }             // كاش / فيزا
}, { timestamps: true });

const SalesInvoice = mongoose.model('SalesInvoice', SalesInvoiceSchema);
export default SalesInvoice;