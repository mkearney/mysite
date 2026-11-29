// The only script on the site. Everything works without it.

// Local time next to the city, e.g. "Portugal, 14:32 local time".
for (const el of document.querySelectorAll("[data-time]")) {
  const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: el.dataset.tz, hour: "2-digit", minute: "2-digit" });
  const place = el.textContent;
  const tick = () => (el.textContent = `${place}, ${fmt.format(new Date())} local time`);
  tick();
  setInterval(tick, 15000);
}

// "Copy address" button. Hidden in the HTML so it only appears when it can work.
for (const btn of document.querySelectorAll("[data-copy]")) {
  if (!navigator.clipboard) continue;
  btn.hidden = false;
  const label = btn.textContent;
  btn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy);
      btn.textContent = "Copied";
    } catch {
      btn.textContent = "Couldn't copy";
    }
    setTimeout(() => (btn.textContent = label), 2000);
  });
}
