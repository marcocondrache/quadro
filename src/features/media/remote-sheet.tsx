import {
  ArrowUUpLeftIcon,
  CaretDownIcon,
  CaretLeftIcon,
  CaretRightIcon,
  CaretUpIcon,
  HouseIcon,
  MinusIcon,
  PlusIcon,
  PowerIcon,
} from "@phosphor-icons/react";
import { Button } from "@ui-sdk/react/button";
import type { ReactNode } from "react";
import { IconButton } from "@/components/icon-button";
import { Sheet } from "@/components/sheet";
import { useHassValue } from "@/lib/hass/hooks";
import { t } from "@/lib/i18n";
import {
  MediaFeature,
  useEntityState,
  useMediaService,
  useStringAttribute,
  useStringListAttribute,
  useSupports,
} from "./media-entity";
import type { MediaPlayer } from "./media-players";
import type { RemoteCommands } from "./media-settings";

/** The key names of Home Assistant's Android TV Remote integration. */
const androidTvCommands: RemoteCommands = {
  up: "DPAD_UP",
  down: "DPAD_DOWN",
  left: "DPAD_LEFT",
  right: "DPAD_RIGHT",
  ok: "DPAD_CENTER",
  back: "BACK",
  home: "HOME",
  volumeUp: "VOLUME_UP",
  volumeDown: "VOLUME_DOWN",
  channelUp: "CHANNEL_UP",
  channelDown: "CHANNEL_DOWN",
};

interface RemoteSheetProps {
  player: MediaPlayer;
  onClosed: () => void;
}

/**
 * The TV's remote, with only what its entities support. Load it lazily, as it
 * brings the drawer.
 */
export default function RemoteSheet({ player, onClosed }: RemoteSheetProps) {
  const remoteId = player.remote ?? "";
  const hasRemote = useHassValue(({ states }) => {
    const remote = states[remoteId];
    return remote !== undefined && remote.state !== "unavailable";
  });
  const commands = { ...androidTvCommands, ...player.remoteCommands };
  const callService = useMediaService();
  const send = (command: keyof RemoteCommands) =>
    void callService("remote", "send_command", remoteId, { command: commands[command] });

  return (
    <Sheet title={t({ en: "Remote", it: "Telecomando" })} onClosed={onClosed}>
      <div className="flex flex-col gap-6">
        <PowerButton player={player} hasRemote={hasRemote} />
        <Sources entityId={player.entityId} />
        {hasRemote && (
          <>
            <ArrowPad send={send} />
            <div className="flex justify-center gap-10">
              <RemoteKey label={t({ en: "Back", it: "Indietro" })} onPress={() => send("back")}>
                <ArrowUUpLeftIcon className="size-6" aria-hidden="true" />
              </RemoteKey>
              <RemoteKey label="Home" onPress={() => send("home")}>
                <HouseIcon className="size-6" aria-hidden="true" />
              </RemoteKey>
            </div>
          </>
        )}
        <div className="flex justify-center gap-10">
          <VolumeRocker entityId={player.entityId} send={hasRemote ? send : undefined} />
          {hasRemote && (
            <Rocker
              label={t({ en: "Channel", it: "Canale" })}
              onUp={() => send("channelUp")}
              onDown={() => send("channelDown")}
            />
          )}
        </div>
      </div>
    </Sheet>
  );
}

function PowerButton({ player, hasRemote }: { player: MediaPlayer; hasRemote: boolean }) {
  const state = useEntityState(player.entityId);
  const canTurnOn = useSupports(player.entityId, MediaFeature.turnOn);
  const canTurnOff = useSupports(player.entityId, MediaFeature.turnOff);
  const remoteState = useEntityState(player.remote ?? "");
  const callService = useMediaService();

  const on = state !== undefined && !["off", "standby", "unavailable"].includes(state);
  const viaPlayer = on ? canTurnOff : canTurnOn;
  if (!viaPlayer && !hasRemote) {
    return null;
  }

  const press = () => {
    if (viaPlayer) {
      void callService("media_player", on ? "turn_off" : "turn_on", player.entityId);
    } else {
      const remoteOn = remoteState === "on";
      void callService("remote", remoteOn ? "turn_off" : "turn_on", player.remote ?? "");
    }
  };

  return (
    <div className="flex justify-center">
      <RemoteKey
        label={on ? t({ en: "Turn off", it: "Spegni" }) : t({ en: "Turn on", it: "Accendi" })}
        onPress={press}
      >
        <PowerIcon
          weight="bold"
          className={`size-6 ${on ? "text-ink" : "text-ink-muted"}`}
          aria-hidden="true"
        />
      </RemoteKey>
    </div>
  );
}

function Sources({ entityId }: { entityId: string }) {
  const sources = useStringListAttribute(entityId, "source_list");
  const current = useStringAttribute(entityId, "source");
  const canSelect = useSupports(entityId, MediaFeature.selectSource);
  const callService = useMediaService();

  if (!canSelect || !sources || sources.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="remote-sources">
      <h3 id="remote-sources" className="text-detail text-ink-muted">
        {t({ en: "Source", it: "Sorgente" })}
      </h3>
      <div className="mt-2 flex flex-wrap gap-2">
        {sources.map((source) => (
          <Button
            key={source}
            aria-pressed={source === current}
            onClick={() => void callService("media_player", "select_source", entityId, { source })}
            className="h-10 rounded-md border-2 border-line bg-transparent px-3 text-detail text-ink-muted hover:bg-elevated aria-pressed:border-elevated aria-pressed:bg-elevated aria-pressed:text-ink"
          >
            {source}
          </Button>
        ))}
      </div>
    </section>
  );
}

function ArrowPad({ send }: { send: (command: keyof RemoteCommands) => void }) {
  const key = "size-16 rounded-md text-ink-muted hover:text-ink";

  return (
    <div className="mx-auto grid w-fit grid-cols-3 grid-rows-3 place-items-center rounded-full bg-elevated/40 p-2">
      <IconButton
        aria-label={t({ en: "Up", it: "Su" })}
        onClick={() => send("up")}
        className={`col-start-2 ${key}`}
      >
        <CaretUpIcon weight="bold" className="size-6" aria-hidden="true" />
      </IconButton>
      <IconButton
        aria-label={t({ en: "Left", it: "Sinistra" })}
        onClick={() => send("left")}
        className={`row-start-2 ${key}`}
      >
        <CaretLeftIcon weight="bold" className="size-6" aria-hidden="true" />
      </IconButton>
      <Button
        onClick={() => send("ok")}
        className="row-start-2 size-16 rounded-full border-0 bg-elevated text-detail hover:bg-control/60 active:bg-control/60"
      >
        OK
      </Button>
      <IconButton
        aria-label={t({ en: "Right", it: "Destra" })}
        onClick={() => send("right")}
        className={`row-start-2 ${key}`}
      >
        <CaretRightIcon weight="bold" className="size-6" aria-hidden="true" />
      </IconButton>
      <IconButton
        aria-label={t({ en: "Down", it: "Giù" })}
        onClick={() => send("down")}
        className={`col-start-2 row-start-3 ${key}`}
      >
        <CaretDownIcon weight="bold" className="size-6" aria-hidden="true" />
      </IconButton>
    </div>
  );
}

interface VolumeRockerProps {
  entityId: string;
  /** Sends the remote's volume keys when the TV's entity has no volume of its own. */
  send?: (command: keyof RemoteCommands) => void;
}

function VolumeRocker({ entityId, send }: VolumeRockerProps) {
  const canStep = useSupports(entityId, MediaFeature.volumeStep);
  const canSet = useSupports(entityId, MediaFeature.volumeSet);
  const callService = useMediaService();

  if (canStep || canSet) {
    return (
      <Rocker
        label="Volume"
        onUp={() => void callService("media_player", "volume_up", entityId)}
        onDown={() => void callService("media_player", "volume_down", entityId)}
      />
    );
  }
  if (send) {
    return (
      <Rocker label="Volume" onUp={() => send("volumeUp")} onDown={() => send("volumeDown")} />
    );
  }
  return null;
}

interface RockerProps {
  label: string;
  onUp: () => void;
  onDown: () => void;
}

/** Up and down with the label between them, as on a remote. */
function Rocker({ label, onUp, onDown }: RockerProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex flex-col items-center rounded-full bg-elevated/40 p-1"
    >
      <Button
        aria-label={t({ en: `${label} up`, it: `${label} su` })}
        onClick={onUp}
        className="size-12 rounded-full border-0 bg-transparent hover:bg-elevated active:bg-elevated"
      >
        <PlusIcon weight="bold" className="size-5" aria-hidden="true" />
      </Button>
      <span className="py-1 text-label text-ink-muted" aria-hidden="true">
        {label}
      </span>
      <Button
        aria-label={t({ en: `${label} down`, it: `${label} giù` })}
        onClick={onDown}
        className="size-12 rounded-full border-0 bg-transparent hover:bg-elevated active:bg-elevated"
      >
        <MinusIcon weight="bold" className="size-5" aria-hidden="true" />
      </Button>
    </div>
  );
}

function RemoteKey({
  label,
  onPress,
  children,
}: {
  label: string;
  onPress: () => void;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-1">
      <Button
        aria-label={label}
        onClick={onPress}
        className="size-14 rounded-full border-0 bg-elevated/40 hover:bg-elevated active:bg-elevated"
      >
        {children}
      </Button>
      <span className="text-label text-ink-muted" aria-hidden="true">
        {label}
      </span>
    </div>
  );
}
