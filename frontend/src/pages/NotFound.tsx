import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Home, AlertTriangle } from "lucide-react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0f172a] text-slate-100 font-sans p-6" dir="rtl">
      <div className="text-center max-w-md mx-auto space-y-6">
        {/* الأيقونة التحذيرية */}
        <div className="flex justify-center">
          <div className="p-4 bg-amber-500/10 rounded-full border border-amber-500/20 text-amber-400 animate-pulse">
            <AlertTriangle className="w-12 h-12" />
          </div>
        </div>

        {/* رقم الخطأ وعنوان الصفحة */}
        <div className="space-y-2">
          <h1 className="text-7xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-b from-white to-slate-500">
            404
          </h1>
          <h2 className="text-xl font-bold text-white">عذراً، الصفحة غير موجودة!</h2>
          <p className="text-sm text-slate-400 max-w-xs mx-auto leading-relaxed">
            المسار الرابط <code className="text-indigo-400 bg-[#1e293b] px-1.5 py-0.5 rounded font-mono text-xs">{location.pathname}</code> الذي تحاول الوصول إليه غير صحيح أو تم نقله.
          </p>
        </div>

        {/* زر العودة إلى الرئيسية باستخدام Link بدلاً من a tag لمنع إعادة تحميل الصفحة بالكامل */}
        <div className="pt-2">
          <Button asChild className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-6 shadow-lg shadow-indigo-900/30 transition-all duration-200">
            <Link to="/" className="flex items-center gap-2">
              <Home className="w-4 h-4" />
              العودة للوحة التحكم الرئيسية
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;