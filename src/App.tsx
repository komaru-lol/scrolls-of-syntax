import { useCallback, useEffect, useState } from 'react';
import { missionIndex, zoneIndex } from '@/curriculum';
import { useGameStore } from '@/state/gameStore';
import { HUD } from '@/components/HUD';
import { ZoneMap } from '@/components/ZoneMap';
import { MissionView } from '@/components/MissionView';
import { BadgeShelf } from '@/components/BadgeShelf';
import { Onboarding } from '@/components/Onboarding';
import { RewardToast, type Reward } from '@/components/RewardToast';

type View = 'map' | 'mission' | 'badges';

interface Location {
  zoneId: string;
  missionId: string;
}

/** Reads `#/zone-01/z01-m3` so missions are linkable and the back button works. */
function readHash(): Location | null {
  const match = /^#\/(zone-\d+)\/([\w-]+)$/.exec(window.location.hash);
  if (!match) return null;
  const [, zoneId, missionId] = match;
  if (!zoneIndex.has(zoneId) || !missionIndex.has(missionId)) return null;
  return { zoneId, missionId };
}

export default function App() {
  const hasOnboarded = useGameStore((s) => s.hasOnboarded);
  const [location, setLocation] = useState<Location | null>(() => readHash());
  const [view, setView] = useState<View>(() => (readHash() ? 'mission' : 'map'));
  const [reward, setReward] = useState<Reward | null>(null);

  useEffect(() => {
    function onHashChange() {
      const next = readHash();
      setLocation(next);
      setView(next ? 'mission' : 'map');
    }
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const openMission = useCallback((zoneId: string, missionId: string) => {
    window.location.hash = `#/${zoneId}/${missionId}`;
    setLocation({ zoneId, missionId });
    setView('mission');
    window.scrollTo({ top: 0 });
  }, []);

  const exitMission = useCallback(() => {
    if (window.location.hash) window.location.hash = '';
    setLocation(null);
    setView('map');
  }, []);

  const zone = location ? zoneIndex.get(location.zoneId) : undefined;
  const mission = location ? missionIndex.get(location.missionId) : undefined;

  const nextMissionId = (() => {
    if (!zone || !mission) return null;
    const index = zone.missions.findIndex((m) => m.id === mission.id);
    if (index < 0 || index + 1 >= zone.missions.length) return null;
    return zone.missions[index + 1].id;
  })();

  if (!hasOnboarded) return <Onboarding />;

  return (
    <div className="flex min-h-full flex-col">
      <HUD
        view={view}
        onOpenMap={() => {
          exitMission();
          setView('map');
        }}
        onOpenBadges={() => setView((previous) => (previous === 'badges' ? 'map' : 'badges'))}
      />

      <div className="flex-1">
        {view === 'badges' ? (
          <BadgeShelf onClose={() => setView(location ? 'mission' : 'map')} />
        ) : view === 'mission' && zone && mission ? (
          <div className="h-[calc(100vh-3.6rem)] min-h-[40rem] pt-3">
            <MissionView
              key={mission.id}
              zone={zone}
              mission={mission}
              onExit={exitMission}
              nextMissionId={nextMissionId}
              onGoToMission={(missionId) => openMission(zone.id, missionId)}
              onReward={setReward}
            />
          </div>
        ) : (
          <ZoneMap onOpenMission={openMission} />
        )}
      </div>

      {reward && <RewardToast reward={reward} onDismiss={() => setReward(null)} />}
    </div>
  );
}
