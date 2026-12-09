"use client";
import { useEffect, useRef, useState } from "react";
import { Bell, BellOff } from "lucide-react";

type Alarm = {
  enabled: boolean;
  minutes: number;
  sound: boolean;
  next: number;
  due: boolean;
};
const storageKey = "upa-water-reminder-v1";
const initial: Alarm = {
  enabled: false,
  minutes: 30,
  sound: false,
  next: 0,
  due: false,
};

function read(fallback: Alarm): Alarm {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return initial;
    const value = JSON.parse(raw);
    return typeof value.enabled === "boolean" &&
      typeof value.sound === "boolean" &&
      typeof value.due === "boolean" &&
      Number.isInteger(value.minutes) &&
      value.minutes >= 1 &&
      value.minutes <= 1440 &&
      Number.isFinite(value.next)
      ? value
      : initial;
  } catch {
    return fallback;
  }
}
export function useWaterReminder(active: boolean) {
  const [alarm, setAlarm] = useState(initial);
  const current = useRef(initial);
  const audio = useRef<AudioContext | null>(null);
  function write(value: Alarm) {
    current.current = value;
    setAlarm(value);
    try {
      localStorage.setItem(storageKey, JSON.stringify(value));
    } catch {
      /* Keep the timer usable for this visit. */
    }
  }
  function prepareAudio() {
    try {
      audio.current ??= new AudioContext();
      void audio.current.resume().catch(() => {});
    } catch {
      /* The visible reminder also works without audio. */
    }
  }
  useEffect(() => {
    function sync() {
      const value = read(current.current);
      current.current = value;
      setAlarm(value);
    }
    sync();
    const onStorage = (e: StorageEvent) => {
      if (e.key === storageKey || e.key === null) sync();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  useEffect(() => {
    if (!active || !alarm.enabled) return;
    let timer: ReturnType<typeof setTimeout>;
    function schedule() {
      clearTimeout(timer);
      if (document.hidden) return;
      const value = read(current.current);
      if (!value.enabled) return;
      if (value.next > Date.now()) {
        timer = setTimeout(schedule, value.next - Date.now());
        return;
      }
      write({ ...value, next: Date.now() + value.minutes * 60000, due: true });
      const ctx = audio.current;
      if (value.sound && ctx?.state === "running") {
        const tone = ctx.createOscillator(),
          volume = ctx.createGain();
        tone.type = "sine";
        tone.frequency.value = 660;
        volume.gain.setValueAtTime(0.001, ctx.currentTime);
        volume.gain.exponentialRampToValueAtTime(0.09, ctx.currentTime + 0.025);
        volume.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.48);
        tone.connect(volume);
        volume.connect(ctx.destination);
        tone.onended = () => {
          tone.disconnect();
          volume.disconnect();
        };
        tone.start();
        tone.stop(ctx.currentTime + 0.5);
      }
    }
    schedule();
    document.addEventListener("visibilitychange", schedule);
    const unlock = () => {
      if (alarm.sound) prepareAudio();
    };
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", schedule);
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, [active, alarm.enabled, alarm.next, alarm.sound]);
  return {
    alarm,
    configure(minutes: number, sound: boolean) {
      if (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440) return;
      if (sound) prepareAudio();
      write({
        enabled: true,
        minutes,
        sound,
        due: false,
        next: Date.now() + minutes * 60000,
      });
    },
    stop() {
      write({ ...read(current.current), enabled: false, next: 0, due: false });
    },
    dismiss() {
      const value = read(current.current);
      if (value.enabled)
        write({
          ...value,
          due: false,
          next: Date.now() + value.minutes * 60000,
        });
    },
  };
}
export type WaterReminder = ReturnType<typeof useWaterReminder>;

export function ReminderSettings({ reminder }: { reminder: WaterReminder }) {
  const { alarm } = reminder;
  const [minutes, setMinutes] = useState(String(alarm.minutes)),
    [sound, setSound] = useState(alarm.sound);
  useEffect(() => {
    setMinutes(String(alarm.minutes));
    setSound(alarm.sound);
  }, [alarm.minutes, alarm.sound]);
  return (
    <section className="logPanel">
      <h2>
        <Bell size={19} /> Water reminder
      </h2>
      <p>
        Choose how often you want a nudge while your journal is open and
        visible. Reminders pause when the app is closed.
      </p>
      <form
        className="alarmForm"
        onSubmit={(e) => {
          e.preventDefault();
          reminder.configure(Number(minutes), sound);
        }}
      >
        <label className="field">
          <span>Minutes between reminders</span>
          <input
            required
            type="number"
            min="1"
            max="1440"
            step="1"
            value={minutes}
            onChange={(e) => setMinutes(e.target.value)}
          />
        </label>
        <label className="check">
          <input
            type="checkbox"
            checked={sound}
            onChange={(e) => setSound(e.target.checked)}
          />{" "}
          Play a gentle chime
        </label>
        <div className="logButtons">
          <button className="primary">
            {alarm.enabled ? "Update reminder" : "Start reminder"}
          </button>
          {alarm.enabled && (
            <button type="button" onClick={reminder.stop}>
              <BellOff size={15} /> Turn off
            </button>
          )}
        </div>
      </form>
      <p className="alarmState" role="status">
        {alarm.enabled
          ? "On · every " +
            alarm.minutes +
            " min · next at " +
            new Date(alarm.next).toLocaleTimeString(undefined, {
              hour: "numeric",
              minute: "2-digit",
            })
          : "Reminders are off on this device."}
      </p>
    </section>
  );
}
