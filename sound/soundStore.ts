import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface SoundStore {
  muted: boolean;
  toggleMuted: () => void;
}

export const useSoundStore = create<SoundStore>()(
  persist(
    (set, get) => ({
      muted: false,
      toggleMuted: () => set({ muted: !get().muted }),
    }),
    {
      name: 'escape-room-sound',
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
