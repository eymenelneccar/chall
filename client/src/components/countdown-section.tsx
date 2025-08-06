import { useState } from "react";
import { Calendar, Clock, Edit, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface CountdownSectionProps {
  challengeStartDate?: string;
}

export default function CountdownSection({ challengeStartDate }: CountdownSectionProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editDays, setEditDays] = useState("50");
  const [totalDays, setTotalDays] = useState(50);

  const startDate = challengeStartDate ? new Date(challengeStartDate) : new Date(2025, 7, 5); // August 5, 2025
  const today = new Date();

  // Ensure startDate is valid
  const validStartDate = challengeStartDate ? new Date(challengeStartDate) : new Date(2025, 7, 5);
  const currentDay = Math.max(1, Math.floor((today.getTime() - validStartDate.getTime()) / (1000 * 60 * 60 * 24)) + 1);
  const daysLeft = Math.max(0, totalDays - currentDay + 1);
  const progressPercentage = Math.min(100, ((currentDay - 1) / totalDays) * 100);

  const handleSaveDays = () => {
    const newDays = parseInt(editDays);
    if (newDays > 0 && newDays <= 365) {
      setTotalDays(newDays);
      setIsEditing(false);
      // Here you would typically save to the backend
    }
  };

  const handleCancelEdit = () => {
    setEditDays(totalDays.toString());
    setIsEditing(false);
  };

  return (
    <div className="mb-8">
      <div className="bg-gradient-to-r from-primary to-secondary rounded-2xl p-6 text-white text-center">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Challenge Progress</h2>
          <div className="flex items-center space-x-2">
            <Calendar className="text-primary h-5 w-5" />
            {isEditing ? (
              <div className="flex items-center space-x-2">
                <Input
                  type="number"
                  value={editDays}
                  onChange={(e) => setEditDays(e.target.value)}
                  className="w-16 h-8 text-sm"
                  min="1"
                  max="365"
                />
                <span className="text-sm font-medium text-gray-600 dark:text-gray-400">أيام</span>
                <Button size="sm" variant="ghost" onClick={handleSaveDays}>
                  <Check className="h-4 w-4 text-green-600" />
                </Button>
                <Button size="sm" variant="ghost" onClick={handleCancelEdit}>
                  <X className="h-4 w-4 text-red-600" />
                </Button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium text-gray-600 dark:text-gray-400">{totalDays}-Day Journey</span>
                <Button size="sm" variant="ghost" onClick={() => {
                  setEditDays(totalDays.toString());
                  setIsEditing(true);
                }}>
                  <Edit className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        </div>
        <div className="text-6xl font-bold mb-2">{daysLeft}</div>
        <p className="text-lg opacity-90">Keep pushing towards transformation! 🚀</p>
        <div className="mt-4 bg-white/20 rounded-full h-3">
          <div
            className="bg-white rounded-full h-3 transition-all duration-500"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
        <p className="text-sm mt-2 opacity-80">
          {Math.round(progressPercentage)}% Complete • Day {currentDay} of {totalDays}
        </p>
      </div>
    </div>
  );
}