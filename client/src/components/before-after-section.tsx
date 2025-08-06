import { useQuery } from "@tanstack/react-query";
import { Camera } from "lucide-react";

interface BeforeAfterSectionProps {
  userId: string;
  onOpenModal: () => void;
}

export default function BeforeAfterSection({ userId, onOpenModal }: BeforeAfterSectionProps) {
  const { data: entries, isLoading } = useQuery({
    queryKey: ['/api/before-after', userId],
  });

  if (isLoading) {
    return (
      <div className="mt-8">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <div className="animate-pulse">
            <div className="h-6 bg-gray-200 rounded w-1/3 mb-6"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array(3).fill(0).map((_, i) => (
                <div key={i} className="h-64 bg-gray-100 rounded-xl"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const currentDay = 28;
  const daysUntilNext = 10 - (currentDay % 10);
  const progressToNext = ((currentDay % 10) / 10) * 100;

  return (
    <div className="mt-8">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900">Transformation Journey</h3>
          <button 
            onClick={onOpenModal}
            className="bg-primary text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center space-x-2"
          >
            <Camera className="h-4 w-4" />
            <span>Add Entry</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Mock entries for demo */}
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-gray-700">Day 1</span>
              <span className="text-xs text-gray-500">3 weeks ago</span>
            </div>
            <img 
              src="https://images.unsplash.com/photo-1594736797933-d0b3321331fb?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300" 
              alt="Day 1 before photo" 
              className="w-full h-32 object-cover rounded-lg mb-3" 
            />
            <p className="text-sm text-gray-600 mb-2"><strong>Mental State:</strong> 6/10</p>
            <p className="text-sm text-gray-600 mb-2"><strong>Energy:</strong> 6/10</p>
            <p className="text-sm text-gray-600"><strong>Notes:</strong> Starting fresh with high hopes!</p>
          </div>

          <div className="bg-gray-50 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-gray-700">Day 10</span>
              <span className="text-xs text-gray-500">2 weeks ago</span>
            </div>
            <img 
              src="https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300" 
              alt="Day 10 progress photo" 
              className="w-full h-32 object-cover rounded-lg mb-3" 
            />
            <p className="text-sm text-gray-600 mb-2"><strong>Mental State:</strong> 7/10</p>
            <p className="text-sm text-gray-600 mb-2"><strong>Energy:</strong> 7/10</p>
            <p className="text-sm text-gray-600"><strong>Notes:</strong> Habits becoming routine!</p>
          </div>

          <div className="bg-gray-50 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-gray-700">Day 20</span>
              <span className="text-xs text-gray-500">1 week ago</span>
            </div>
            <img 
              src="https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300" 
              alt="Day 20 progress photo" 
              className="w-full h-32 object-cover rounded-lg mb-3" 
            />
            <p className="text-sm text-gray-600 mb-2"><strong>Mental State:</strong> 8/10</p>
            <p className="text-sm text-gray-600 mb-2"><strong>Energy:</strong> 8/10</p>
            <p className="text-sm text-gray-600"><strong>Notes:</strong> Seeing real changes in mindset!</p>
          </div>
        </div>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600 mb-2">
            Next check-in in <strong>{daysUntilNext} days</strong>
          </p>
          <div className="bg-gray-200 rounded-full h-2 max-w-xs mx-auto">
            <div 
              className="bg-primary rounded-full h-2" 
              style={{ width: `${progressToNext}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
