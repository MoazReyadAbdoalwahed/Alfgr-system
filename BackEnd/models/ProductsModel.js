import mongoose from 'mongoose';

const ProductSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    wholesalePrice: {
        type: Number,
        required: true,
        default: 0
    },
    purchasePrice: {
        type: Number,
        default: 0
    },
    salePrice: {
        type: Number,
        required: true,
        default: 0
    },
    stock: {
        type: Number,
        required: true,
        default: 0
    },
    sku: {
        type: String,
        unique: true,
        sparse: true
    },
    // تفعيل الربط الديناميكي بجدول الفئات (Categories) عبر الـ ID
    category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        required: false // يمكنك جعله true إذا كان اختيار الفئة إجبارياً لكل منتج
    }
}, { timestamps: true });

const Product = mongoose.model('Product', ProductSchema);
export default Product;