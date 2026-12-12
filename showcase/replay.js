import {applyActivity, makeDefaultSnapshot, performCare} from "./lifecycle.mjs";

const events = [
  ["Start the build", "running", "build"],
  ["Complete the build", "completed", "build"],
  ["Repeat its completion", "completed", "build"],
  ["Feed the companion", "feed", null],
  ["Complete a second task", "completed", "test"]
];
const start = Date.UTC(2026, 0, 1, 12);
const element = id => document.getElementById(id);
const items = events.map(([title]) => {
  const li = document.createElement("li");
  li.textContent = title;
  element("timeline").append(li);
  return li;
});
let state;
let index;

function display(message) {
  const stage = state.stage;
  element("pet").src = stage + ".webp";
  element("pet").alt = "Lantern jelly drake " + stage;
  element("stage").textContent = stage[0].toUpperCase() + stage.slice(1);
  element("xp").textContent = state.experience + " XP";
  element("bar").max = stage === "egg" ? 20 : 75;
  element("bar").value = state.experience;
  element("report").textContent = message;
  element("step").disabled = index === events.length;
  items.forEach((li, i) => li.classList.toggle("done", i < index));
}
function reset() {
  state = makeDefaultSnapshot(new Date(start));
  index = 0;
  display("The egg starts at 0 XP. Its first growth threshold is 20 XP.");
}
element("step").addEventListener("click", () => {
  const [title, action, eventID] = events[index++];
  const now = new Date(start + index * 60_000);
  const prior = state;
  const result = action === "feed" ? performCare(prior, action, now) :
    applyActivity(prior, action, {now, eventID, title});
  state = result.snapshot;
  let message = result.applied === false ? "This completion was already recorded. Experience stays at " + state.experience + " XP." :
    title + " added " + (state.experience - prior.experience) + " XP.";
  if (state.stage !== prior.stage) message += " The egg hatched!";
  display(message);
});
element("reset").addEventListener("click", reset);
reset();
