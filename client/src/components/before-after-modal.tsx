import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Camera, X } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface BeforeAfterModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  currentDay: number;
}

export default function BeforeAfterModal({ isOpen, onClose, userId, currentDay }: BeforeAfterModalProps) {
  const [mentalState, setMentalState] = useState(7);
  const [energyLevel, setEnergyLevel] = useState(8);
  const [notes, setNotes] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);

  const queryClient = useQueryClient();

  const createEntryMutation = useMutation({
    mutationFn: async (data: {
      userId: string;
      day: number;
      date: Date;
      photo?: string;
      mentalState: number;
      energyLevel: number;
      notes: string;
    }) => {
      const response = await apiRequest('POST', '/api/before-after', data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/before-after', userId] });
      onClose();
      resetForm();
    },
  });

  const resetForm = () => {
    setMentalState(7);
    setEnergyLevel(8);
    setNotes("");
    setPhoto(null);
  };

  const handleSubmit = () => {
    createEntryMutation.mutate({
      userId,
      day: currentDay,
      date: new Date(),
      photo: photo || undefined,
      mentalState,
      energyLevel,
      notes,
    });
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setPhoto(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-xl font-bold text-gray-900">
              Day {currentDay} Check-in
            </DialogTitle>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Photo/Image
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              {photo ? (
                <div className="relative">
                  <img src={photo} alt="Upload preview" className="w-full h-32 object-cover rounded" />
                  <Button
                    variant="ghost"
                    size="sm"
                    className="absolute top-2 right-2"
                    onClick={() => setPhoto(null)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <label className="cursor-pointer">
                  <Camera className="text-gray-400 h-8 w-8 mx-auto mb-2" />
                  <p className="text-gray-500">Click to upload or take photo</p>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileUpload}
                  />
                </label>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Mental State: {mentalState}/10
            </label>
            <input
              type="range"
              min="1"
              max="10"
              value={mentalState}
              onChange={(e) => setMentalState(parseInt(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>Struggling</span>
              <span>Thriving</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Energy Level: {energyLevel}/10
            </label>
            <input
              type="range"
              min="1"
              max="10"
              value={energyLevel}
              onChange={(e) => setEnergyLevel(parseInt(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>Exhausted</span>
              <span>Energized</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes & Reflections
            </label>
            <Textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="How are you feeling? What changes have you noticed?"
            />
          </div>

          <div className="flex space-x-3 pt-4">
            <Button
              variant="outline"
              className="flex-1"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              className="flex-1 bg-primary hover:bg-green-700"
              onClick={handleSubmit}
              disabled={createEntryMutation.isPending}
            >
              {createEntryMutation.isPending ? "Saving..." : "Save Entry"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
