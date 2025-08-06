import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Gift, Trophy, Star, Crown, Medal } from "lucide-react";

interface RewardSystemProps {
  isOpen: boolean;
  onClose: () => void;
  points: number;
}

const REWARDS = [
  { threshold: 40, title: "محارب اليوم", description: "وصلت لـ 40 نقطة! أنت بطل حقيقي", icon: Medal, color: "from-yellow-400 to-orange-500" },
  { threshold: 45, title: "قاهر التحديات", description: "45 نقطة! إرادتك لا تُقهر", icon: Trophy, color: "from-orange-500 to-red-500" },
  { threshold: 50, title: "ملك الإنتاجية", description: "50 نقطة! أنت في القمة", icon: Crown, color: "from-red-500 to-purple-600" },
  { threshold: 54, title: "الإنجاز الكامل", description: "54/54 نقطة! إنجاز مثالي!", icon: Star, color: "from-purple-600 to-pink-500" }
];

export default function RewardSystem({ isOpen, onClose, points }: RewardSystemProps) {
  const [currentReward, setCurrentReward] = useState<typeof REWARDS[0] | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (isOpen && points >= 40) {
      // Find the highest reward threshold achieved
      const reward = REWARDS.filter(r => points >= r.threshold).pop();
      setCurrentReward(reward || null);
      setShowConfetti(true);
      
      setTimeout(() => setShowConfetti(false), 3000);
    }
  }, [isOpen, points]);

  if (!currentReward) return null;

  const IconComponent = currentReward.icon;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className={`max-w-md mx-auto bg-gradient-to-br ${currentReward.color} text-white border-none`}>
        <DialogTitle className="sr-only">Reward Achievement</DialogTitle>
        
        <div className="text-center p-6 relative overflow-hidden">
          {showConfetti && (
            <div className="absolute inset-0 pointer-events-none">
              {[...Array(30)].map((_, i) => (
                <div
                  key={i}
                  className="absolute animate-bounce"
                  style={{
                    left: `${Math.random() * 100}%`,
                    top: `${Math.random() * 100}%`,
                    animationDelay: `${Math.random() * 2}s`,
                    animationDuration: `${1 + Math.random()}s`
                  }}
                >
                  {i % 4 === 0 ? '🎉' : i % 4 === 1 ? '✨' : i % 4 === 2 ? '🏆' : '⭐'}
                </div>
              ))}
            </div>
          )}
          
          <div className="relative z-10">
            <div className="flex justify-center mb-4">
              <div className="p-4 bg-white/20 rounded-full animate-pulse">
                <IconComponent className="h-12 w-12 text-yellow-200" />
              </div>
            </div>
            
            <h2 className="text-2xl font-bold mb-2 text-yellow-100">
              🎉 مبروك! 🎉
            </h2>
            
            <h3 className="text-xl font-bold mb-4 text-white">
              {currentReward.title}
            </h3>
            
            <div className="bg-black/30 rounded-lg p-4 mb-6">
              <div className="flex items-center justify-center mb-3">
                <Gift className="h-6 w-6 text-yellow-300 mr-2" />
                <span className="text-lg font-bold text-yellow-200">
                  {points} نقطة
                </span>
              </div>
              <p className="text-white/90 leading-relaxed">
                {currentReward.description}
              </p>
            </div>

            <div className="bg-white/10 rounded-lg p-4 mb-6">
              <h4 className="font-bold text-yellow-200 mb-2">🎁 مكافأتك:</h4>
              <div className="space-y-2 text-sm">
                {points >= 54 && (
                  <p className="text-green-200">• إنجاز مثالي - استحق يوم راحة!</p>
                )}
                {points >= 50 && (
                  <p className="text-blue-200">• وجبة مفضلة أو حلوى خاصة</p>
                )}
                {points >= 45 && (
                  <p className="text-purple-200">• فيلم أو حلقة من مسلسل مفضل</p>
                )}
                {points >= 40 && (
                  <p className="text-yellow-200">• 30 دقيقة وقت حر لهوايتك المفضلة</p>
                )}
              </div>
            </div>
            
            <Button 
              onClick={onClose}
              className="bg-white text-gray-800 hover:bg-gray-100 font-bold px-8 py-3 rounded-full shadow-lg transform hover:scale-105 transition-all"
            >
              استمر في التحدي! 💪
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}