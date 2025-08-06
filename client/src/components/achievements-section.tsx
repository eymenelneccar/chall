import { Trophy, Flame, Star, Lock } from "lucide-react";

interface AchievementsSectionProps {
  userId: string;
}

export default function AchievementsSection({ userId }: AchievementsSectionProps) {
  const achievements = [
    {
      id: 1,
      title: "First Week",
      description: "Complete 7 days",
      icon: Trophy,
      unlocked: true,
      color: "from-secondary to-purple-600",
    },
    {
      id: 2,
      title: "Hot Streak",
      description: "10 day streak",
      icon: Flame,
      unlocked: true,
      color: "from-accent to-orange-500",
    },
    {
      id: 3,
      title: "Point Master",
      description: "1000+ points",
      icon: Star,
      unlocked: true,
      color: "from-primary to-green-600",
    },
    {
      id: 4,
      title: "Consistency",
      description: "20 day streak",
      icon: Lock,
      unlocked: false,
      color: "bg-gray-300",
    },
  ];

  return (
    <div className="mt-8">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-6">Recent Achievements</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {achievements.map((achievement) => {
            const IconComponent = achievement.icon;
            
            return (
              <div
                key={achievement.id}
                className={`text-center p-4 rounded-xl transition-all ${
                  achievement.unlocked
                    ? `bg-gradient-to-br ${achievement.color} text-white`
                    : achievement.color + " text-gray-600"
                }`}
              >
                <IconComponent className="h-6 w-6 mx-auto mb-2" />
                <p className="text-sm font-medium">{achievement.title}</p>
                <p className={`text-xs ${achievement.unlocked ? "opacity-80" : ""}`}>
                  {achievement.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
