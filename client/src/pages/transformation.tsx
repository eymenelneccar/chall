
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Lock, Camera, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import BeforeAfterModal from "@/components/before-after-modal";

export default function TransformationPage() {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [password, setPassword] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState("");

  const { data: user } = useQuery({
    queryKey: ['/api/user/eymen'],
  });

  const { data: habitTracking } = useQuery({
    queryKey: ['/api/habit-tracking', user?.id],
    enabled: !!user?.id,
  });

  const { data: beforeAfterEntries } = useQuery({
    queryKey: ['/api/before-after', user?.id],
    enabled: !!user?.id && isUnlocked,
  });

  const userId = user?.id || "";
  const currentDay = habitTracking?.currentDay || 1;

  useEffect(() => {
    const savedPassword = localStorage.getItem('transformation_access');
    if (savedPassword === '235711') {
      setIsUnlocked(true);
    }
  }, []);

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === '235711') {
      setIsUnlocked(true);
      setError("");
      localStorage.setItem('transformation_access', '235711');
    } else {
      setError("كود خاطئ، حاول مرة أخرى");
    }
  };

  if (!isUnlocked) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-8 w-full max-w-md">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center mx-auto mb-4">
              <Lock className="text-white h-8 w-8" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              صفحة محمية
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              ادخل الكود للوصول لصفحة التحول
            </p>
          </div>
          
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <Input
                type="password"
                placeholder="ادخل الكود"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="text-center text-lg tracking-widest"
              />
              {error && (
                <p className="text-red-500 text-sm mt-2 text-center">{error}</p>
              )}
            </div>
            <Button 
              type="submit" 
              className="w-full bg-primary hover:bg-green-700"
            >
              دخول
            </Button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center">
                <Calendar className="text-white h-5 w-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">رحلة التحول</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">تتبع التقدم اليومي</p>
              </div>
            </div>
            <Button
              onClick={() => {
                localStorage.removeItem('transformation_access');
                setIsUnlocked(false);
              }}
              variant="outline"
            >
              قفل الصفحة
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">رحلة التحول</h3>
            <Button 
              onClick={() => setShowModal(true)}
              className="bg-primary text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center space-x-2"
            >
              <Camera className="h-4 w-4" />
              <span>إضافة إدخال</span>
            </Button>
          </div>

          {beforeAfterEntries && beforeAfterEntries.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {beforeAfterEntries.map((entry: any) => (
                <div key={entry.id} className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
                  <div className="text-center mb-4">
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
                      اليوم {entry.day}
                    </span>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {new Date(entry.createdAt).toLocaleDateString('ar-SA')}
                    </p>
                  </div>
                  
                  {entry.photoUrl && (
                    <div className="mb-4">
                      <img 
                        src={entry.photoUrl} 
                        alt={`Day ${entry.day}`}
                        className="w-full h-40 object-cover rounded-lg"
                      />
                    </div>
                  )}
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">الوزن:</span>
                      <span className="font-medium">{entry.weight} كغ</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">الحالة النفسية:</span>
                      <span className="font-medium">{entry.mentalState}/10</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">مستوى الطاقة:</span>
                      <span className="font-medium">{entry.energyLevel}/10</span>
                    </div>
                    {entry.notes && (
                      <div className="mt-3">
                        <p className="text-gray-700 dark:text-gray-300 text-xs bg-white dark:bg-gray-600 p-2 rounded">
                          {entry.notes}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Camera className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                لا توجد إدخالات بعد
              </h3>
              <p className="text-gray-500 dark:text-gray-400 mb-4">
                ابدأ بتوثيق رحلة التحول الخاصة بك
              </p>
              <Button 
                onClick={() => setShowModal(true)}
                className="bg-primary hover:bg-green-700"
              >
                إضافة أول إدخال
              </Button>
            </div>
          )}
        </div>
      </main>

      <BeforeAfterModal 
        isOpen={showModal} 
        onClose={() => setShowModal(false)}
        userId={userId}
        currentDay={currentDay}
      />
    </div>
  );
}
