import mongoose from 'mongoose';

const PurchaseInvoiceSchema = new mongoose.Schema({
    purchaseInvoiceNumber: {
        type: String,
        required: true,
        unique: true // رقم فاتورة المورد (مثال: PUR-9902)
    },
    supplierName: {
        type: String,
        required: true // الشركة الموردة أو المصنع
    },
    receivedDate: {
        type: Date,
        required: true,
        default: Date.now // تاريخ الاستلام الفعلي
    },
    items: [
        {
            productId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Product',
                required: true
            },
            name: { type: String, required: true },
            barcode: { type: String },
            quantityReceived: { type: Number, required: true }, // الكمية الموردة
            purchasePrice: { type: Number, required: true },    // 👈 سعر الشراء الفعلي (ج.م) من المورد
            suggestedSalePrice: { type: Number },              // سعر البيع المقترح المكتوب في الشاشة
            suggestedWholesalePrice: { type: Number }          // سعر الجملة المقترح المكتوب في الشاشة
        }
    ],
    totalInvoiceAmount: {
        type: Number,
        required: true,
        default: 0 // فاتورة حسابية مستحقة للمورد (مجموع سعر الشراء × الكمية الموردة)
    }
}, { timestamps: true });

const PurchaseInvoice = mongoose.model('PurchaseInvoice', PurchaseInvoiceSchema);
export default PurchaseInvoice;