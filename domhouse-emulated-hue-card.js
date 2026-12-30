/*
 * DomHouse Emulated Hue Card
 * Salvatore Lentini · DomHouse.it
 */
const DH_EHUE_VERSION = "1.0.1";

const BAD = ["unknown", "unavailable", "", null, undefined];
const fmtDT = (t) =>
  new Date(t).toLocaleString("it-IT", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
const fmtT = (t) => new Date(t).toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" });
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

class DomHouseEmulatedHueCard extends HTMLElement {
  static getConfigElement() {
    return document.createElement("domhouse-emulated-hue-card-editor");
  }

  static getStubConfig(hass) {
    const ids = Object.keys(hass?.states || {});
    return {
      name: "Emulated Hue",
      entity: ids.find((e) => /^sensor\.emulated_hue_ultimo_contatto/.test(e)) || "",
      unauthorized_entity: ids.find((e) => /^sensor\.emulated_hue_ip_non_autorizzati/.test(e)) || "",
      threshold: 10,
    };
  }

  setConfig(config) {
    if (!config) throw new Error("Configurazione non valida");
    this._config = { name: "Emulated Hue", threshold: 10, ...config };
    this._built = false;
    if (this._hass) this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._render();
  }

  connectedCallback() {
    this._timer = setInterval(() => this._render(), 30000);
  }

  disconnectedCallback() {
    clearInterval(this._timer);
  }

  getCardSize() {
    return 3;
  }

  getGridOptions() {
    return { columns: 12, min_columns: 6 };
  }

  _moreInfo(entityId) {
    if (!entityId) return;
    const ev = new Event("hass-more-info", { bubbles: true, composed: true });
    ev.detail = { entityId };
    this.dispatchEvent(ev);
  }

  _build() {
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `
      <style>
        :host { --ok: var(--success-color, #43a047); --ko: var(--error-color, #db4437); --wr: var(--warning-color, #ffa000); }
        ha-card { padding: 16px 18px; }
        .head { display: flex; align-items: center; gap: 12px; }
        .ic { width: 44px; height: 44px; border-radius: 12px; display: flex; align-items: center; justify-content: center;
              cursor: pointer; transition: background .3s, color .3s; flex-shrink: 0; }
        .ic ha-icon { --mdc-icon-size: 26px; }
        .t { flex: 1; min-width: 0; cursor: pointer; }
        .name { font-size: 16px; font-weight: 500; color: var(--primary-text-color); }
        .st { font-size: 13px; transition: color .3s; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .badge { text-align: center; padding: 6px 12px; border-radius: 10px; cursor: pointer; transition: background .3s, color .3s; flex-shrink: 0; }
        .badge .n { font-size: 20px; font-weight: 600; line-height: 1.1; }
        .badge .l { font-size: 10px; opacity: .8; }
        .meta { display: flex; justify-content: space-between; gap: 8px; font-size: 11px; color: var(--secondary-text-color); margin: 16px 0 6px; }
        .bar { height: 6px; border-radius: 3px; overflow: hidden; background: var(--divider-color, rgba(127,127,127,.25)); }
        .bar div { height: 100%; transition: width .8s ease, background .3s; }
        .list { margin-top: 14px; border-top: 1px solid var(--divider-color); padding-top: 10px; display: grid; gap: 6px; }
        .row { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--primary-text-color); }
        .row ha-icon { --mdc-icon-size: 17px; color: var(--wr); }
        .row .ip { font-family: var(--code-font-family, monospace); flex: 1; }
        .row .ts { font-size: 12px; color: var(--secondary-text-color); }
        .list:empty { display: none; }
      </style>
      <ha-card>
        <div class="head">
          <div class="ic" id="ic"><ha-icon id="ici"></ha-icon></div>
          <div class="t" id="t"><div class="name" id="name"></div><div class="st" id="st"></div></div>
          <div class="badge" id="badge"><div class="n" id="n">0</div><div class="l">IP non aut.</div></div>
        </div>
        <div class="meta"><span id="m1"></span><span id="m2"></span></div>
        <div class="bar"><div id="bar"></div></div>
        <div class="list" id="list"></div>
      </ha-card>`;
    const $ = (id) => this.shadowRoot.getElementById(id);
    $("ic").addEventListener("click", () => this._moreInfo(this._config.entity));
    $("t").addEventListener("click", () => this._moreInfo(this._config.entity));
    $("badge").addEventListener("click", () => this._moreInfo(this._config.unauthorized_entity));
    this._lastList = undefined;
    this._built = true;
  }

  _render() {
    if (!this._config || !this._hass) return;
    if (!this._built) this._build();
    const $ = (id) => this.shadowRoot.getElementById(id);
    const c = this._config;
    const soglia = Number(c.threshold) || 10;

    const ent = c.entity ? this._hass.states[c.entity] : undefined;
    const s = ent?.state;
    const valid = !BAD.includes(s) && !isNaN(new Date(s).getTime());
    const min = valid ? (Date.now() - new Date(s).getTime()) / 60000 : null;
    const m = min !== null ? Math.max(0, Math.floor(min)) : null;
    const ago = m === null ? "" : m < 1 ? "meno di un minuto fa" : m < 60 ? `${m} min fa` : `${Math.floor(m / 60)} h ${m % 60} min fa`;

    let col, icon, txt, w, right;
    if (!ent) {
      col = "var(--secondary-text-color)"; icon = "mdi:help-network-outline"; w = 0; right = "";
      txt = c.entity ? "Sensore non trovato" : "Scegli il sensore del master";
    } else if (!valid) {
      col = "var(--wr)"; icon = "mdi:access-point-off"; txt = "Nessun contatto dall'avvio"; w = 0;
      right = `soglia ${soglia} min`;
    } else if (min < soglia) {
      col = "var(--ok)"; icon = "mdi:access-point-check"; txt = `Master attivo · ${ago}`;
      w = ((soglia - min) / soglia) * 100;
      right = `soglia ${soglia} min · ${Math.ceil(soglia - min)} min rimasti`;
    } else {
      col = "var(--ko)"; icon = "mdi:access-point-remove"; txt = `Master silenzioso · ${ago}`; w = 100;
      right = `soglia superata da ${Math.floor(min - soglia)} min`;
    }

    $("name").textContent = c.name;
    $("ici").setAttribute("icon", icon);
    $("ic").style.color = col;
    $("ic").style.background = `color-mix(in srgb, ${col} 18%, transparent)`;
    $("st").textContent = txt;
    $("st").style.color = col;
    $("m1").textContent = valid ? `Ultimo contatto ${fmtT(s)}` : "Ultimo contatto –";
    $("m2").textContent = right;
    $("bar").style.width = `${w}%`;
    $("bar").style.background = col;

    const u = c.unauthorized_entity && this._hass.states[c.unauthorized_entity];
    const ips = (u && u.attributes.ip) || {};
    const keys = Object.keys(ips);
    const known = !!u && !BAD.includes(u.state);
    const n = known ? parseInt(u.state) || keys.length : "–";
    const bc = !known ? "var(--secondary-text-color)" : n === 0 ? "var(--ok)" : "var(--wr)";
    $("badge").style.display = c.unauthorized_entity ? "" : "none";
    $("n").textContent = n;
    $("badge").style.color = bc;
    $("badge").style.background = `color-mix(in srgb, ${bc} 15%, transparent)`;

    const sorted = keys.sort((a, b) => new Date(ips[b]) - new Date(ips[a]));
    const html = sorted
      .map((ip) => `<div class="row"><ha-icon icon="mdi:shield-alert-outline"></ha-icon><span class="ip">${esc(ip)}</span><span class="ts">${esc(fmtDT(ips[ip]))}</span></div>`)
      .join("");
    if (html !== this._lastList) {
      $("list").innerHTML = html;
      this._lastList = html;
    }
  }
}

class DomHouseEmulatedHueCardEditor extends HTMLElement {
  setConfig(config) {
    this._config = config;
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    if (this._form) this._form.hass = hass;
    else this._render();
  }

  _render() {
    if (!this._hass || !this._config) return;
    if (!this._form) {
      this.innerHTML = `
        <style>
          .dh-credit { text-align: center; font-size: 12px; color: var(--secondary-text-color); margin-top: 18px; padding-top: 10px;
                       border-top: 1px solid var(--divider-color); }
          .dh-credit a { color: var(--primary-color); text-decoration: none; }
        </style>
        <div id="f"></div>
        <div class="dh-credit">Salvatore Lentini · <a href="https://www.domhouse.it" target="_blank" rel="noopener">DomHouse.it</a></div>`;
      this._form = document.createElement("ha-form");
      this._form.schema = [
        { name: "name", selector: { text: {} } },
        { name: "entity", required: true, selector: { entity: { domain: "sensor" } } },
        { name: "unauthorized_entity", selector: { entity: { domain: "sensor" } } },
        { name: "threshold", selector: { number: { min: 1, max: 120, step: 1, mode: "box", unit_of_measurement: "min" } } },
      ];
      const labels = {
        name: "Nome",
        entity: "Sensore ultimo contatto master",
        unauthorized_entity: "Sensore IP non autorizzati (opzionale)",
        threshold: "Soglia silenzio master",
      };
      this._form.computeLabel = (s) => labels[s.name] || s.name;
      this._form.addEventListener("value-changed", (ev) => {
        this._config = ev.detail.value;
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this._config }, bubbles: true, composed: true }));
      });
      this.querySelector("#f").appendChild(this._form);
    }
    this._form.hass = this._hass;
    this._form.data = this._config;
  }
}

customElements.define("domhouse-emulated-hue-card", DomHouseEmulatedHueCard);
customElements.define("domhouse-emulated-hue-card-editor", DomHouseEmulatedHueCardEditor);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "domhouse-emulated-hue-card",
  name: "DomHouse Emulated Hue Card",
  description: "Stato del master Emulated Hue e IP non autorizzati",
  preview: true,
  documentationURL: "https://github.com/SalvatoreITA/Emulated-Hue",
});

console.info(
  `%c DOMHOUSE-EMULATED-HUE-CARD %c v${DH_EHUE_VERSION} `,
  "color:#fff;background:#43a047;font-weight:700;border-radius:3px 0 0 3px",
  "color:#43a047;background:#fff;font-weight:700;border-radius:0 3px 3px 0"
);
