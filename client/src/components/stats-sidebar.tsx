import { useQuery } from "@tanstack/react-query";
import { Flame } from "lucide-react";

interface StatsSidebarProps {
  userId: string;
  onOpenRewardModal: () => void;
}

export default function StatsSidebar({ userId, onOpenRewardModal }: StatsSidebarProps) {
  const { data: habitTracking, isLoading } = useQuery({
    queryKey: ['/api/habit-tracking', userId],
    enabled: !!userId,
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        {Array(4).fill(0).map((_, i) => (
          <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <div className="animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
              <div className="h-24 bg-gray-100 rounded"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  const level = habitTracking?.currentLevel || 1;
  const totalPoints = habitTracking?.totalPoints || 0;
  const currentLevelPoints = totalPoints % 200;
  const levelProgress = (currentLevelPoints / 200) * 100;
  const rewardsProgress = ((totalPoints % 50) / 50) * 100;
  const rewardsEarned = Math.floor(totalPoints / 50);
  const pointsToNextReward = 50 - (totalPoints % 50);

  return (
    <div className="space-y-6">
      {/* Level Progress */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <h4 className="font-bold text-gray-900 mb-4">Level Progress</h4>
        <div className="text-center">
          <div className="relative w-24 h-24 mx-auto mb-4">
            <svg className="w-24 h-24 transform -rotate-90" viewBox="0 0 36 36">
              <path 
                className="text-gray-200" 
                stroke="currentColor" 
                strokeWidth="3" 
                fill="none" 
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path 
                className="text-secondary" 
                stroke="currentColor" 
                strokeWidth="3" 
                fill="none" 
                strokeDasharray={`${levelProgress}, 100`}
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-2xl font-bold text-secondary">{level}</span>
            </div>
          </div>
          <p className="text-sm text-gray-600 mb-2">Level {level}</p>
          <p className="text-xs text-gray-500">{currentLevelPoints} / 200 XP to Level {level + 1}</p>
        </div>
      </div>

      {/* Streaks */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <h4 className="font-bold text-gray-900 mb-4">Current Streaks</h4>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">📚 Study</span>
            <div className="flex items-center space-x-1">
              <Flame className="text-orange-500 h-3 w-3" />
              <span className="text-sm font-semibold">15</span>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">🙏 Prayers</span>
            <div className="flex items-center space-x-1">
              <Flame className="text-orange-500 h-3 w-3" />
              <span className="text-sm font-semibold">27</span>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">🏃 Exercise</span>
            <div className="flex items-center space-x-1">
              <Flame className="text-orange-500 h-3 w-3" />
              <span className="text-sm font-semibold">8</span>
            </div>
          </div>
        </div>
      </div>

      {/* Next Reward */}
      <div className="bg-gradient-to-br from-accent to-orange-500 rounded-2xl p-6 text-white">
        <h4 className="font-bold mb-2">Next Reward</h4>
        <div className="text-center">
          <div className="text-3xl mb-2">🎁</div>
          <p className="text-sm opacity-90 mb-3">
            {pointsToNextReward} points to unlock!
          </p>
          <div className="bg-white/20 rounded-full h-2">
            <div 
              className="bg-white rounded-full h-2" 
              style={{ width: `${rewardsProgress}%` }}
            />
          </div>
          <p className="text-xs mt-2 opacity-80">
            {totalPoints % 50} / 50 points
          </p>
        </div>
      </div>

      {/* Weekly Stats */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <h4 className="font-bold text-gray-900 mb-4">This Week</h4>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Days Completed</span>
            <span className="font-semibold">5/7</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Total Points</span>
            <span className="font-semibold text-primary">267</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Best Day</span>
            <span className="font-semibold">54 pts</span>
          </div>
        </div>
      </div>
    </div>
  );
}
