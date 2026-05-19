import mongoose from 'mongoose';

const SalesInvoiceSchema = new mongoose.Schema({
    invoiceNumber: {
        type: String,
        required: true,
        unique: true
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
            salePrice: { type: Number, required: true },
            wholesalePrice: { type: Number, required: true }, // لحساب التكلفة بدقة
            totalItemPrice: { type: Number, required: true },
            priceType: { type: String, enum: ["sale", "wholesale", "custom"], default: "sale" } // نوع السعر المستخدم
        }
    ],
    totalAmount: { type: Number, required: true, default: 0 }, // إجمالي حساب الفاتورة (بيع)
    totalCost: { type: Number, required: true, default: 0 },   // إجمالي التكلفة (جملة)
    netProfit: { type: Number, required: true, default: 0 },   // صافي الربح من الفاتورة للـ Dashboard
    paymentMethod: { type: String, default: "كاش" }             // كاش / فيزا
}, { timestamps: true });

const SalesInvoice = mongoose.model('SalesInvoice', SalesInvoiceSchema);
export default SalesInvoice;