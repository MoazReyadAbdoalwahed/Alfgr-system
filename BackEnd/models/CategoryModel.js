import mongoose from 'mongoose';

const CategorySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        unique: true
    },
    description: {
        type: String,
        default: ""
    },
    color: {
        type: String,
        required: true,
        default: "#6B7280"
    }
}, { timestamps: true });

const Category = mongoose.model('Category', CategorySchema);
export default Category;
