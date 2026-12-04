(() => {
  "use strict";

  const STORAGE_KEY = "raas.redat.wukro.demo.v1";
  const station = window.RAAS_STATION || {
    id: "wukro-main-station", name: "Wukro Bus Station",
    city: "Wukro", region: "Tigray", country: "Ethiopia"
  };
  const $ = id => document.getElementById(id);
  const safeText = value => String(value ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  })[c]);
  const makeId = () => `BUS-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2,6).toUpperCase()}`;

  function readRecords() {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{"buses":[]}');
      return Array.isArray(value.buses) ? value.buses : [];
    } catch (_) { return []; }
  }

  let buses = readRecords();
  let pendingDepartureId = null;

  function saveRecords() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ buses }));
    } catch (_) {
      toast("This browser could not save the demo record. Check its storage settings.");
    }
  }

  function renderStation() {
    $("stationHeading").textContent = station.name;
    $("stationLocation").textContent = `${station.city} · ${station.region} · ${station.country}`;
    const status = $("locationStatus");
    status.querySelector(".status-dot").className = "status-dot ok";
    status.lastElementChild.textContent = "Fixed demo station profile · GPS is not used";
  }

  function switchTab(name) {
    const add = name === "add";
    $("tabAdd").classList.toggle("active", add);
    $("tabDeparted").classList.toggle("active", !add);
    $("tabAdd").setAttribute("aria-selected", String(add));
    $("tabDeparted").setAttribute("aria-selected", String(!add));
    $("tabAdd").tabIndex = add ? 0 : -1;
    $("tabDeparted").tabIndex = add ? -1 : 0;
    $("panelAdd").hidden = !add;
    $("panelDeparted").hidden = add;
    if (!add) renderDepartureOptions();
  }

  function formatTimestamp(timestamp) {
    const date = new Date(timestamp);
    return Number.isNaN(date.getTime()) ? "" :
      date.toLocaleString([], { dateStyle:"medium", timeStyle:"short" });
  }

  function renderActivity() {
    const list = $("activityList");
    const recent = buses.slice().sort((a,b) => b.createdAt - a.createdAt).slice(0,6);
    if (!recent.length) {
      list.innerHTML = '<div class="empty-activity">No bus records yet. Type any bus number and add a bus to begin.</div>';
      return;
    }
    list.innerHTML = recent.map(bus => {
      const departed = bus.status === "departed";
      const time = departed ? (bus.departedAt || bus.createdAt) : bus.createdAt;
      return `<div class="activity-entry">
        <span class="activity-symbol ${departed ? "departed" : ""}" aria-hidden="true">${departed ? "↗" : "+"}</span>
        <div class="activity-text">
          <strong>${safeText(bus.identifier)} · ${departed ? "BUS DEPARTED" : "BUS ADDED"}</strong>
          <small>${safeText(station.name)} · ${safeText(new Date(time).toLocaleDateString([], {day:"numeric",month:"short"}))}</small>
        </div>
        <time class="activity-time">${safeText(new Date(time).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"}))}</time>
      </div>`;
    }).join("");
  }

  function renderDepartureOptions() {
    const select = $("departedBusSelect");
    const available = buses.filter(bus => bus.status === "active")
      .sort((a,b) => a.createdAt - b.createdAt);
    const previous = select.value;
    select.innerHTML = available.length
      ? '<option value="">Choose a bus…</option>' + available.map(bus =>
          `<option value="${safeText(bus.id)}">${safeText(bus.identifier)} — added ${safeText(formatTimestamp(bus.createdAt))}</option>`
        ).join("")
      : '<option value="">No buses waiting at this station</option>';
    if (available.some(bus => bus.id === previous)) select.value = previous;
    else if (available.length === 1) select.value = available[0].id;
    renderSelectedBus();
  }

  function renderSelectedBus() {
    const bus = buses.find(item => item.id === $("departedBusSelect").value && item.status === "active");
    $("confirmDepartBtn").disabled = !bus;
    $("selectedBusCard").innerHTML = bus
      ? `<div class="selected-details">
          <div class="detail-cell"><small>Bus number</small><strong>${safeText(bus.identifier)}</strong></div>
          <div class="detail-cell"><small>Station</small><strong>${safeText(station.name)}</strong></div>
          <div class="detail-cell"><small>Added</small><strong>${safeText(formatTimestamp(bus.createdAt))}</strong></div>
        </div>`
      : `<div class="selected-placeholder"><span class="placeholder-icon" aria-hidden="true">▤</span>
          <div><strong>No bus selected</strong><p>Select a bus that was added at this station.</p></div></div>`;
  }

  function handleAddBus(event) {
    event.preventDefault();
    const identifier = $("busIdentifier").value.trim();
    const message = $("addBusMessage");
    message.className = "form-message";
    message.textContent = "";
    if (!identifier) {
      message.textContent = "Please type the bus number.";
      $("busIdentifier").focus();
      return;
    }
    const duplicate = buses.some(bus =>
      bus.status === "active" && bus.identifier.toLowerCase() === identifier.toLowerCase()
    );
    if (duplicate) {
      message.textContent = `Bus ${identifier} is already waiting in this browser's demo list.`;
      return;
    }
    buses.unshift({
      id: makeId(), identifier, stationId: station.id,
      stationName: station.name, status: "active", createdAt: Date.now()
    });
    saveRecords();
    renderActivity();
    renderDepartureOptions();
    $("addBusForm").reset();
    message.className = "form-message success";
    message.textContent = `Bus ${identifier} added to ${station.name}.`;
    toast(`Bus ${identifier} added.`);
  }

  function confirmDeparted() {
    const bus = buses.find(item => item.id === $("departedBusSelect").value && item.status === "active");
    if (!bus) return;
    pendingDepartureId = bus.id;
    $("confirmDescription").textContent =
      `Confirm that bus ${bus.identifier} has physically departed from ${station.name}.`;
    const dialog = $("confirmDialog");
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
  }

  function completeDeparture() {
    const bus = buses.find(item => item.id === pendingDepartureId && item.status === "active");
    if (!bus) {
      $("confirmDialog").close();
      return;
    }
    bus.status = "departed";
    bus.departedAt = Date.now();
    saveRecords();
    $("confirmDialog").close();
    pendingDepartureId = null;
    renderDepartureOptions();
    renderActivity();
    toast(`Departure of bus ${bus.identifier} recorded in this browser.`);
  }

  function toast(message) {
    const item = document.createElement("div");
    item.className = "toast";
    item.textContent = message;
    $("toastRegion").append(item);
    window.setTimeout(() => item.remove(), 3600);
  }

  function updateClock() {
    const now = new Date();
    $("clockTime").textContent = now.toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"});
    $("clockDate").textContent = now.toLocaleDateString([], {weekday:"short",day:"numeric",month:"short",year:"numeric"});
  }

  function init() {
    renderStation();
    renderDepartureOptions();
    renderActivity();
    updateClock();
    window.setInterval(updateClock, 30000);
    $("tabAdd").addEventListener("click", () => switchTab("add"));
    $("tabDeparted").addEventListener("click", () => switchTab("departed"));
    $("addBusForm").addEventListener("submit", handleAddBus);
    $("departedBusSelect").addEventListener("change", renderSelectedBus);
    $("confirmDepartBtn").addEventListener("click", confirmDeparted);
    $("acceptConfirmBtn").addEventListener("click", completeDeparture);
    $("cancelConfirmBtn").addEventListener("click", () => $("confirmDialog").close());
    $("tabAdd").addEventListener("keydown", event => {
      if (event.key === "ArrowRight") { event.preventDefault(); switchTab("departed"); $("tabDeparted").focus(); }
    });
    $("tabDeparted").addEventListener("keydown", event => {
      if (event.key === "ArrowLeft") { event.preventDefault(); switchTab("add"); $("tabAdd").focus(); }
    });
  }

  document.addEventListener("DOMContentLoaded", init, { once:true });
})();
