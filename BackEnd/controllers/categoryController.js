import Category from "../models/CategoryModel.js";

// 1. إضافة فئة جديدة
const addCategory = async (req, res) => {
    try {
        const { name, description = "", color = "#6B7280" } = req.body;

        if (!name) {
            return res.status(400).json({ message: "يجب إدخال اسم الفئة" });
        }

        // التحقق من عدم تكرار اسم الفئة
        const existingCategory = await Category.findOne({ name: name.trim() });
        if (existingCategory) {
            return res.status(400).json({ message: "هذه الفئة موجودة بالفعل!" });
        }

        const newCategory = new Category({
            name: name.trim(),
            description,
            color
        });

        await newCategory.save();

        res.status(201).json({
            message: "تم إضافة الفئة بنجاح ✨",
            category: newCategory
        });
    } catch (error) {
        res.status(500).json({ message: "حدث خطأ في الخادم", error: error.message });
    }
};

// 2. جلب جميع الفئات
const getAllCategories = async (req, res) => {
    try {
        const categories = await Category.find({}).sort({ createdAt: -1 });
        res.status(200).json(categories);
    } catch (error) {
        res.status(500).json({ message: "فشل جلب الفئات", error: error.message });
    }
};

// 3. جلب فئة واحدة عبر الـ ID
const getCategoryById = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);
        if (!category) {
            return res.status(404).json({ message: "الفئة غير موجودة!" });
        }
        res.status(200).json(category);
    } catch (error) {
        res.status(500).json({ message: "خطأ في البحث عن الفئة", error: error.message });
    }
};

// 4. تحديث فئة
const updateCategory = async (req, res) => {
    try {
        const { name, description, color } = req.body;

        const updateData = {};
        if (name) updateData.name = name.trim();
        if (description !== undefined) updateData.description = description;
        if (color) updateData.color = color;

        // التحقق من عدم تكرار الاسم الجديد
        if (name) {
            const existingCategory = await Category.findOne({
                name: name.trim(),
                _id: { $ne: req.params.id }
            });
            if (existingCategory) {
                return res.status(400).json({ message: "اسم الفئة مستخدم بالفعل!" });
            }
        }

        const updatedCategory = await Category.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        );

        if (!updatedCategory) {
            return res.status(404).json({ message: "الفئة غير موجودة!" });
        }

        res.status(200).json({
            message: "تم تحديث الفئة بنجاح 👍",
            category: updatedCategory
        });
    } catch (error) {
        res.status(500).json({ message: "فشل تحديث الفئة", error: error.message });
    }
};

// 5. حذف فئة
const deleteCategory = async (req, res) => {
    try {
        const deletedCategory = await Category.findByIdAndDelete(req.params.id);
        if (!deletedCategory) {
            return res.status(404).json({ message: "الفئة غير موجودة!" });
        }
        res.status(200).json({ message: "تم حذف الفئة بنجاح 🗑️" });
    } catch (error) {
        res.status(500).json({ message: "فشل حذف الفئة", error: error.message });
    }
};

export { addCategory, getAllCategories, getCategoryById, updateCategory, deleteCategory };
