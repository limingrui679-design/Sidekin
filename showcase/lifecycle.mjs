// src/shared/task-timing.ts
var WINDOW = 128;
function observeTiming(history, id, status, timeMs) {
  if (!id || !Number.isFinite(timeMs)) return history;
  const index = history.findIndex((sample) => typeof sample !== "number" && sample.id === id);
  if (status === "running") {
    return index < 0 ? [...history, { id, startMs: timeMs }].slice(-WINDOW) : history;
  }
  const start = history[index];
  if (!start || typeof start === "number") return history;
  const duration = timeMs - start.startMs;
  if (duration < 0) return history.filter((_, i) => i !== index);
  return history.map((sample, i) => i === index ? duration : sample);
}
function restoreTiming(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.slice(-WINDOW).filter(
    (sample) => typeof sample === "number" ? Number.isFinite(sample) && sample >= 0 : sample !== null && typeof sample === "object" && typeof sample.id === "string" && Number.isFinite(sample.startMs)
  ).map((sample) => typeof sample === "number" ? sample : { id: sample.id, startMs: sample.startMs });
}
function observedStart(history, id) {
  const target = history.find((sample) => typeof sample !== "number" && sample.id === id);
  return typeof target === "object" ? target.startMs : void 0;
}

// src/shared/lifecycle.ts
var MAXIMUM_OFFLINE_INTERVAL_MS = 12 * 60 * 60 * 1e3;
var STAGE_RANK = {
  egg: 0,
  hatchling: 1,
  juvenile: 2,
  ascended: 3,
  legendary: 4
};
function iso(now = /* @__PURE__ */ new Date()) {
  return now.toISOString();
}
function clamp(value) {
  return Math.min(100, Math.max(0, value));
}
function clampStats(snapshot) {
  snapshot.stats.hunger = clamp(snapshot.stats.hunger);
  snapshot.stats.mood = clamp(snapshot.stats.mood);
  snapshot.stats.energy = clamp(snapshot.stats.energy);
}
function recalculateStage(snapshot) {
  const earned = snapshot.experience < 20 ? "egg" : snapshot.experience < 75 ? "hatchling" : snapshot.experience < 180 ? "juvenile" : snapshot.experience < 360 ? "ascended" : "legendary";
  if (STAGE_RANK[earned] > STAGE_RANK[snapshot.stage]) snapshot.stage = earned;
}
function makeDefaultSnapshot(now = /* @__PURE__ */ new Date()) {
  const timestamp = iso(now);
  return {
    schemaVersion: 5,
    name: "Sprout",
    createdAt: timestamp,
    lastUpdatedAt: timestamp,
    activityChangedAt: timestamp,
    stats: { hunger: 76, mood: 82, energy: 78 },
    experience: 0,
    stage: "egg",
    isSleeping: false,
    codexActivity: "idle",
    wardrobe: { theme: "nova", customTemplateID: null },
    careAffinity: 0,
    sparkAffinity: 0,
    feedCount: 0,
    playCount: 0,
    restCount: 0,
    completedTasks: 0,
    failedTasks: 0,
    processedCodexSignals: [],
    activeCodexTaskIDs: [],
    taskTimings: [],
    lastCodexSignalAt: null,
    lastCodexSignalActivity: null,
    activityFeed: []
  };
}
function migrateSnapshot(raw, now = /* @__PURE__ */ new Date()) {
  const base = makeDefaultSnapshot(now);
  const current = { ...raw };
  delete current.cosmetics;
  const legacyStage = current.stage;
  const stage = legacyStage === "guardian" || legacyStage === "dreamer" ? "ascended" : legacyStage && legacyStage in STAGE_RANK ? legacyStage : base.stage;
  const legacyWardrobe = current.wardrobe ?? {};
  return {
    ...base,
    ...current,
    schemaVersion: 5,
    stage,
    stats: { ...base.stats, ...current.stats ?? {} },
    wardrobe: {
      theme: typeof legacyWardrobe.theme === "string" ? legacyWardrobe.theme : base.wardrobe.theme,
      customTemplateID: typeof legacyWardrobe.customTemplateID === "string" || legacyWardrobe.customTemplateID === null ? legacyWardrobe.customTemplateID : base.wardrobe.customTemplateID
    },
    processedCodexSignals: current.processedCodexSignals ?? [],
    activeCodexTaskIDs: current.activeCodexTaskIDs ?? (current.activityFeed ?? []).filter((item) => item.status === "running").map((item) => item.id),
    taskTimings: restoreTiming(current.taskTimings),
    activityFeed: current.activityFeed ?? []
  };
}
function advance(snapshot, now = /* @__PURE__ */ new Date()) {
  const result = structuredClone(snapshot);
  const last = new Date(result.lastUpdatedAt).getTime();
  const rawInterval = now.getTime() - last;
  if (!Number.isFinite(rawInterval) || rawInterval <= 0) return result;
  const hours = Math.min(rawInterval, MAXIMUM_OFFLINE_INTERVAL_MS) / 36e5;
  const hoursToWake = Math.max(0, (99 - result.stats.energy) / 18);
  const asleep = result.isSleeping ? Math.min(hours, hoursToWake) : 0;
  const awake = hours - asleep;
  if (result.isSleeping) {
    result.stats.hunger -= asleep * 2;
    result.stats.mood += asleep;
    result.stats.energy += asleep * 18;
    clampStats(result);
    if (hours >= hoursToWake) result.isSleeping = false;
  }
  result.stats.hunger -= awake * 4;
  result.stats.mood -= awake * 1.3;
  result.stats.energy -= awake * 2.2;
  clampStats(result);
  result.lastUpdatedAt = iso(now);
  if (["completed", "failed"].includes(result.codexActivity)) {
    if (now.getTime() - new Date(result.activityChangedAt).getTime() > 12e3) {
      result.codexActivity = "idle";
      result.activityChangedAt = iso(now);
    }
  }
  recalculateStage(result);
  return result;
}
function performCare(snapshot, action, now = /* @__PURE__ */ new Date()) {
  const result = advance(snapshot, now);
  let motion;
  if (action === "feed") {
    result.isSleeping = false;
    result.stats.hunger += 28;
    result.stats.mood += 5;
    result.stats.energy += 2;
    result.experience += 7;
    result.careAffinity += 3;
    result.feedCount += 1;
    motion = "feed";
  } else if (action === "play") {
    result.isSleeping = false;
    result.stats.mood += 25;
    result.stats.energy -= 8;
    result.stats.hunger -= 4;
    result.experience += 9;
    result.sparkAffinity += 4;
    result.playCount += 1;
    motion = "play";
  } else if (result.isSleeping) {
    result.isSleeping = false;
    result.stats.mood += 2;
    motion = "wake";
  } else {
    result.isSleeping = true;
    result.stats.energy += 18;
    result.stats.hunger -= 3;
    result.experience += 4;
    result.careAffinity += 1;
    result.restCount += 1;
    motion = "sleep";
  }
  clampStats(result);
  result.lastUpdatedAt = iso(now);
  recalculateStage(result);
  return { snapshot: result, motion };
}
function upsertFeed(items, activity, eventID, title, project, now, earlierStart) {
  if (activity === "idle") return items;
  const id = eventID || `sidekin-${now.getTime()}`;
  const index = items.findIndex((item) => item.id === id);
  const current = index >= 0 ? items[index] : void 0;
  const startedAt = earlierStart === void 0 ? current?.startedAt ?? iso(now) : iso(new Date(earlierStart));
  const next = {
    id,
    title: title?.trim() || current?.title || "Codex task",
    project: project?.trim() || current?.project || "Local workspace",
    status: activity,
    startedAt,
    updatedAt: iso(now),
    durationMs: activity === "running" ? void 0 : Math.max(0, now.getTime() - new Date(startedAt).getTime())
  };
  const result = index >= 0 ? items.filter((_, itemIndex) => itemIndex !== index) : [...items];
  result.push(next);
  return result.slice(-5);
}
function aggregateActivity(items, fallback) {
  if (items.some((item) => item.status === "running")) return "running";
  return fallback;
}
function applyActivity(snapshot, activity, options = {}) {
  const now = options.now ?? /* @__PURE__ */ new Date();
  const signalKey = options.eventID ? `${activity}:${options.eventID}` : void 0;
  if (options.deduplicate !== false) {
    const terminal = options.eventID && ["completed", "failed"].some((status) => snapshot.processedCodexSignals.includes(`${status}:${options.eventID}`));
    const alreadyRunning = activity === "running" && options.eventID && snapshot.activeCodexTaskIDs?.includes(options.eventID);
    if (terminal || alreadyRunning || signalKey && snapshot.processedCodexSignals.includes(signalKey)) {
      return { snapshot, applied: false, motion: motionFor(snapshot) };
    }
    if (!signalKey && snapshot.lastCodexSignalAt) {
      const previous = new Date(snapshot.lastCodexSignalAt);
      if (now < previous) return { snapshot, applied: false, motion: motionFor(snapshot) };
      if (snapshot.lastCodexSignalActivity === activity && now.getTime() - previous.getTime() < 5e3) {
        return { snapshot, applied: false, motion: motionFor(snapshot) };
      }
    }
  }
  const effective = new Date(Math.max(now.getTime(), new Date(snapshot.lastUpdatedAt).getTime()));
  const result = advance(snapshot, effective);
  if (options.eventID && activity !== "idle" && options.trackTiming !== false) {
    result.taskTimings = observeTiming(result.taskTimings ?? [], options.eventID, activity, now.getTime());
  }
  result.lastCodexSignalAt = iso(now);
  result.lastCodexSignalActivity = activity;
  if (signalKey) result.processedCodexSignals = [...result.processedCodexSignals, signalKey].slice(-64);
  result.activityChangedAt = iso(effective);
  result.activityFeed = upsertFeed(
    result.activityFeed,
    activity,
    options.eventID,
    options.title,
    options.project,
    now,
    options.eventID ? observedStart(snapshot.taskTimings ?? [], options.eventID) : void 0
  );
  const active = new Set(snapshot.activeCodexTaskIDs ?? snapshot.activityFeed.filter((item) => item.status === "running").map((item) => item.id));
  if (options.eventID) {
    if (activity === "running") active.add(options.eventID);
    if (activity === "completed" || activity === "failed") active.delete(options.eventID);
  }
  result.activeCodexTaskIDs = [...active];
  result.codexActivity = active.size ? "running" : aggregateActivity(result.activityFeed, activity);
  if (activity === "running") {
    result.isSleeping = false;
    result.stats.energy -= 1;
    result.stats.hunger -= 0.5;
  } else if (activity === "completed") {
    result.isSleeping = false;
    result.experience += 15;
    result.stats.mood += 10;
    result.stats.energy -= 2;
    result.careAffinity += 4;
    result.completedTasks += 1;
  } else if (activity === "failed") {
    result.isSleeping = false;
    result.experience += 4;
    result.stats.mood -= 4;
    result.stats.energy -= 3;
    result.careAffinity += 1;
    result.failedTasks += 1;
  }
  clampStats(result);
  result.lastUpdatedAt = iso(effective);
  recalculateStage(result);
  return { snapshot: result, applied: true, motion: motionFor(result) };
}
function motionFor(snapshot) {
  if (snapshot.isSleeping) return "sleep";
  if (snapshot.codexActivity === "running") {
    return snapshot.experience % 2 === 0 ? "working-scan" : "working-run";
  }
  if (snapshot.codexActivity === "completed") return "celebrate";
  if (snapshot.codexActivity === "failed") return "fail";
  const cycle = Math.floor(Date.now() / 9e3) % 4;
  return ["idle-float", "idle-look", "idle-stretch", "idle-hop"][cycle];
}
function stageProgress(snapshot) {
  if (snapshot.stage === "egg") return Math.min(1, snapshot.experience / 20);
  if (snapshot.stage === "hatchling") return Math.min(1, Math.max(0, (snapshot.experience - 20) / 55));
  if (snapshot.stage === "juvenile") return Math.min(1, Math.max(0, (snapshot.experience - 75) / 105));
  if (snapshot.stage === "ascended") return Math.min(1, Math.max(0, (snapshot.experience - 180) / 180));
  return 1;
}
export {
  advance,
  applyActivity,
  makeDefaultSnapshot,
  migrateSnapshot,
  motionFor,
  performCare,
  stageProgress
};
