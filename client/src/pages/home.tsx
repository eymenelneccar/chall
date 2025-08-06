import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Calendar, Coins, Flame, Star, User } from "lucide-react";
import CountdownSection from "@/components/countdown-section";
import DailyTasksSection from "@/components/daily-tasks-section";
import StatsSidebar from "@/components/stats-sidebar";
import AchievementsSection from "@/components/achievements-section";
import RewardModal from "@/components/reward-modal";
import CalendarSection from "@/components/calendar-section";
import PersonalInfoModal from "@/components/personal-info-modal";
import DailyTasksWidget from "@/components/daily-tasks-widget";

export default function Home() {
  const [showRewardModal, setShowRewardModal] = useState(false);
  const [showPersonalInfoModal, setShowPersonalInfoModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [lastTotalPoints, setLastTotalPoints] = useState(0);

  const { data: user } = useQuery({
    queryKey: ['/api/user/eymen'],
  });

  const { data: habitTracking } = useQuery({
    queryKey: ['/api/habit-tracking', user?.id],
    enabled: !!user?.id,
  });

  const userId = user?.id || "";
  const currentDay = habitTracking?.currentDay || 1;
  const totalPoints = habitTracking?.totalPoints || 0;
  const currentStreak = habitTracking?.currentStreak || 0;
  const currentLevel = habitTracking?.currentLevel || 1;

  // Check if a new reward was unlocked - only at exact 50 point milestones
  useEffect(() => {
    if (totalPoints > lastTotalPoints && lastTotalPoints > 0) {
      // Check if we just crossed a 50-point milestone
      const oldRewardCount = Math.floor(lastTotalPoints / 50);
      const newRewardCount = Math.floor(totalPoints / 50);
      
      if (newRewardCount > oldRewardCount) {
        setShowRewardModal(true);
      }
    }
    setLastTotalPoints(totalPoints);
  }, [totalPoints, lastTotalPoints]);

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
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">Enjaz Challenge</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">50-Day Journey with Eymen</p>
              </div>
            </div>
            <div className="flex items-center space-x-6">
              <button 
                onClick={() => window.open('/transformation', '_blank')}
                className="flex items-center space-x-2 hover:bg-gray-100 dark:hover:bg-gray-700 px-3 py-2 rounded-lg transition-colors text-sm"
              >
                <span className="text-gray-600 dark:text-gray-300">🚀 Transformation Journey</span>
              </button>
              <button 
                onClick={() => setShowPersonalInfoModal(true)}
                className="flex items-center space-x-2 hover:bg-gray-100 dark:hover:bg-gray-700 px-3 py-2 rounded-lg transition-colors"
              >
                <User className="text-primary h-5 w-5" />
                <span className="font-semibold text-gray-900 dark:text-white">Eymen</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
          {/* Left Column - Calendar */}
          <div className="xl:col-span-1">
            <CalendarSection 
              userId={userId} 
              selectedDate={selectedDate}
              onDateSelect={setSelectedDate}
            />
          </div>

          {/* Center Column - Main Content */}
          <div className="xl:col-span-2 space-y-6">
            <CountdownSection challengeStartDate={habitTracking?.challengeStartDate} />
            <DailyTasksSection userId={userId} selectedDate={selectedDate} />
            <AchievementsSection userId={userId} />
          </div>

          {/* Right Column - Stats */}
          <div className="xl:col-span-1 space-y-6">
            <DailyTasksWidget userId={userId} />
            <StatsSidebar 
              userId={userId} 
              onOpenRewardModal={() => setShowRewardModal(true)} 
            />
          </div>
        </div>
      </main>

      <RewardModal 
        isOpen={showRewardModal} 
        onClose={() => setShowRewardModal(false)} 
        totalPoints={totalPoints}
      />

      <PersonalInfoModal 
        isOpen={showPersonalInfoModal} 
        onClose={() => setShowPersonalInfoModal(false)}
        userId={userId}
      />
    </div>
  );
}