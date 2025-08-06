import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Calendar, ChevronLeft, ChevronRight, CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CalendarSectionProps {
  userId: string;
  selectedDate: Date;
  onDateSelect: (date: Date) => void;
}

export default function CalendarSection({ userId, selectedDate, onDateSelect }: CalendarSectionProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  
  const challengeStartDate = new Date(2025, 7, 5); // August 5, 2025
  const today = new Date();
  
  // Get the start and end of the current month for fetching data
  const monthStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const monthEnd = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
  
  const { data: weeklyTasks } = useQuery({
    queryKey: ['/api/weekly-tasks', userId, monthStart.toISOString().split('T')[0], monthEnd.toISOString().split('T')[0]],
    enabled: !!userId,
  });

  const getDaysInMonth = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const firstDayWeek = firstDay.getDay();
    
    const days = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < firstDayWeek; i++) {
      days.push(null);
    }
    
    // Add all days of the month
    for (let day = 1; day <= lastDay.getDate(); day++) {
      days.push(new Date(year, month, day));
    }
    
    return days;
  };

  const getDayStatus = (date: Date) => {
    if (!weeklyTasks || !date) return 'empty';
    
    const dateStr = date.toISOString().split('T')[0];
    const dayTasks = weeklyTasks.find((task: any) => 
      new Date(task.date).toISOString().split('T')[0] === dateStr
    );
    
    if (!dayTasks) return 'no-data';
    return dayTasks.completed ? 'completed' : 'incomplete';
  };

  const isDateInChallenge = (date: Date) => {
    if (!date) return false;
    // Allow all dates to be clickable
    return true;
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setMonth(newDate.getMonth() - 1);
      } else {
        newDate.setMonth(newDate.getMonth() + 1);
      }
      return newDate;
    });
  };

  const days = getDaysInMonth();
  const monthNames = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">Challenge Calendar</h3>
        <Calendar className="h-5 w-5 text-primary" />
      </div>

      {/* Month Navigation */}
      <div className="flex items-center justify-between mb-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigateMonth('prev')}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <h4 className="font-semibold text-gray-900 dark:text-white">
          {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
        </h4>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigateMonth('next')}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <div key={day} className="text-center text-xs font-medium text-gray-500 dark:text-gray-400 py-2">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {days.map((date, index) => {
          if (!date) {
            return <div key={index} className="h-8" />;
          }

          const status = getDayStatus(date);
          const isSelected = selectedDate && date.toDateString() === selectedDate.toDateString();
          const isToday = date.toDateString() === today.toDateString();
          const inChallenge = isDateInChallenge(date);
          const isFutureDate = date > today;

          return (
            <button
              key={date.toISOString()}
              onClick={() => onDateSelect(date)}
              className={cn(
                "h-8 w-8 text-xs rounded-lg transition-colors relative",
                isSelected && "ring-2 ring-primary",
                isToday && "bg-primary text-white",
                !isToday && !isSelected && status === 'completed' && "bg-green-100 text-green-800",
                !isToday && !isSelected && status === 'incomplete' && "bg-red-100 text-red-800",
                !isToday && !isSelected && status === 'no-data' && !isFutureDate && "bg-gray-100 text-gray-600",
                !isToday && !isSelected && isFutureDate && "bg-blue-50 text-blue-600",
                !isToday && !isSelected && "hover:bg-gray-200"
              )}
            >
              {date.getDate()}
              {status === 'completed' && (
                <CheckCircle className="absolute -top-1 -right-1 h-3 w-3 text-green-600" />
              )}
              {status === 'incomplete' && !isFutureDate && (
                <XCircle className="absolute -top-1 -right-1 h-3 w-3 text-red-600" />
              )}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-4 text-xs space-y-1">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-green-100 rounded"></div>
          <span className="text-gray-600 dark:text-gray-400">Completed</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-red-100 rounded"></div>
          <span className="text-gray-600 dark:text-gray-400">Incomplete</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-primary rounded"></div>
          <span className="text-gray-600 dark:text-gray-400">Today</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-blue-50 border border-blue-200 rounded"></div>
          <span className="text-gray-600 dark:text-gray-400">Available</span>
        </div>
      </div>
    </div>
  );
}