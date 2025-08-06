import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface RewardModalProps {
  isOpen: boolean;
  onClose: () => void;
  totalPoints: number;
}

export default function RewardModal({ isOpen, onClose, totalPoints }: RewardModalProps) {
  const rewards = [
    { id: 1, title: "30 minutes free time", color: "bg-primary hover:bg-green-700" },
    { id: 2, title: "Favorite snack", color: "bg-secondary hover:bg-purple-700" },
    { id: 3, title: "Custom reward", color: "bg-accent hover:bg-yellow-600" },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <div className="text-center">
          <div className="text-6xl mb-4">🎉</div>
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-gray-900 mb-2">
              Reward Unlocked!
            </DialogTitle>
          </DialogHeader>
          <p className="text-gray-600 mb-6">
            You've completed enough tasks to earn a reward! Choose your reward:
          </p>
          
          <div className="space-y-3">
            {rewards.map((reward) => (
              <Button
                key={reward.id}
                className={`w-full py-3 text-white transition-colors ${reward.color}`}
                onClick={onClose}
              >
                {reward.title}
              </Button>
            ))}
          </div>
          
          <Button
            variant="ghost"
            className="mt-4 text-gray-500 text-sm"
            onClick={onClose}
          >
            Save for later
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
