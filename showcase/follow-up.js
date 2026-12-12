(() => {
  const panel = document.querySelector("#follow-up");
  function comparison(data, selection) {
    const { minuteselapsed } = selection;
    const r = data.rows.find(
      (x) => x.ageSeconds === Number(minuteselapsed) * 60,
    );
    return {
      unit: "Mean absolute error in remaining seconds · lower is better",
      rows: [
        ["Conditional estimate", r.conditionalMaeSeconds],
        ["Historical median", r.baselineMaeSeconds],
      ],
      digits: 1,
      context: `${data.historyRuns} August–October runs initialise history. Of ${data.followUpRuns} later November runs, ${r.eligible} were still running here; ${r.issued} received a forecast.`,
      conclusion: `${r.upperCovered} of ${r.upperIssued} available upper estimates covered the observed finish. These records measure GitHub workflow attempts rather than desktop users.`,
    };
  }
  function render(data) {
    const fields = [...panel.querySelectorAll("select")];
    const selection = Object.fromEntries(
      fields.map((s) => [s.dataset.control, s.value]),
    );
    const view = comparison(data, selection);
    panel.querySelector(".case-unit").textContent = view.unit;
    panel.querySelector(".case-result").textContent = view.conclusion;
    panel.querySelector(".case-method").textContent = view.context;
    const scale = Math.max(...view.rows.map(([, x]) => x), 0.001);
    const bars = panel.querySelector(".case-bars");
    bars.replaceChildren(
      ...view.rows.map(([label, value]) => {
        const row = document.createElement("div");
        row.className = "case-row";
        const name = document.createElement("span");
        name.textContent = label;
        const track = document.createElement("span");
        track.className = "case-track";
        track.style.width = (value / scale) * 100 + "%";
        track.setAttribute("aria-hidden", "true");
        const number = document.createElement("b");
        number.textContent = value.toLocaleString("en-US", {
          minimumFractionDigits: view.digits,
          maximumFractionDigits: view.digits,
        });
        row.append(name, track, number);
        return row;
      }),
    );
  }
  fetch("timing-transfer.json")
    .then((response) => {
      if (!response.ok) throw Error("Comparison unavailable");
      return response.json();
    })
    .then((data) => {
      render(data);
      panel.addEventListener("change", () => render(data));
    })
    .catch(() => {
      panel.querySelector(".case-unit").textContent =
        "Open the source results to read this comparison.";
    });
})();
