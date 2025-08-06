
import { useState } from "react";
import { Camera, Edit3, User } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface PersonalInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
}

export default function PersonalInfoModal({ isOpen, onClose, userId }: PersonalInfoModalProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [userInfo, setUserInfo] = useState({
    name: "Eymen",
    age: "25",
    location: "Damascus, Syria",
    goal: "Build consistent daily habits",
  });

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setProfileImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    setIsEditing(false);
    // Here you would typically save to the backend
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle>Personal Info</DialogTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsEditing(!isEditing)}
            >
              <Edit3 className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="text-center mb-4">
          <div className="relative w-20 h-20 mx-auto mb-3">
            {profileImage ? (
              <img 
                src={profileImage} 
                alt="Profile" 
                className="w-20 h-20 rounded-full object-cover border-4 border-primary"
              />
            ) : (
              <div className="w-20 h-20 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center">
                <User className="text-white h-8 w-8" />
              </div>
            )}
            
            {isEditing && (
              <label className="absolute bottom-0 right-0 w-6 h-6 bg-primary rounded-full flex items-center justify-center cursor-pointer">
                <Camera className="text-white h-3 w-3" />
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageUpload}
                />
              </label>
            )}
          </div>
        </div>

        <div className="space-y-3">
          {isEditing ? (
            <>
              <div>
                <Label htmlFor="name" className="text-sm font-medium text-gray-700 dark:text-gray-300">Name</Label>
                <Input
                  id="name"
                  value={userInfo.name}
                  onChange={(e) => setUserInfo(prev => ({ ...prev, name: e.target.value }))}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="age" className="text-sm font-medium text-gray-700 dark:text-gray-300">Age</Label>
                <Input
                  id="age"
                  value={userInfo.age}
                  onChange={(e) => setUserInfo(prev => ({ ...prev, age: e.target.value }))}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="location" className="text-sm font-medium text-gray-700 dark:text-gray-300">Location</Label>
                <Input
                  id="location"
                  value={userInfo.location}
                  onChange={(e) => setUserInfo(prev => ({ ...prev, location: e.target.value }))}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="goal" className="text-sm font-medium text-gray-700 dark:text-gray-300">Goal</Label>
                <Input
                  id="goal"
                  value={userInfo.goal}
                  onChange={(e) => setUserInfo(prev => ({ ...prev, goal: e.target.value }))}
                  className="mt-1"
                />
              </div>
              <Button
                onClick={handleSave}
                className="w-full bg-primary hover:bg-green-700"
              >
                Save Changes
              </Button>
            </>
          ) : (
            <>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">Name:</span>
                <span className="text-sm font-medium text-gray-900 dark:text-white">{userInfo.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">Age:</span>
                <span className="text-sm font-medium text-gray-900 dark:text-white">{userInfo.age}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">Location:</span>
                <span className="text-sm font-medium text-gray-900 dark:text-white">{userInfo.location}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">Goal:</span>
                <span className="text-sm font-medium text-gray-900 dark:text-white">{userInfo.goal}</span>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
