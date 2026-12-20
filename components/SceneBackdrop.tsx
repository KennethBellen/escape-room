import RoomArt from '@/components/room/RoomArt';

export default function SceneBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute top-1/2 left-1/2 aspect-[16/10] w-[max(100vw,160vh)] -translate-x-1/2 -translate-y-1/2 scale-105 opacity-60 blur-[3px]">
        <RoomArt
          noteFound={false}
          drawerOpen={false}
          safeOpen={false}
          powered={false}
          escaped={false}
          beam={null}
          highlighted={null}
          clock="15:00"
          urgent={false}
        />
      </div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(10,10,10,0.35),rgba(10,10,10,0.92)_75%)]" />
    </div>
  );
}
