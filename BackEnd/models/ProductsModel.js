import mongoose from 'mongoose';

const ProductSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true, // 👈 تركناه مطلوباً فقط، وحذفنا شرط unique لمنع الخطأ
    },
    wholesalePrice: {
        type: Number,
        required: true,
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
        sparse: true // ⚠️ الباركود يفضل أن يظل فريداً حتى لا تتداخل المنتجات عند المسح بالليزر
    },
    category: {
        type: String,
        default: "عام"
    }
}, { timestamps: true });

const Product = mongoose.model('Product', ProductSchema);
export default Product;