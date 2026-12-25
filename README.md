# ⚡ Kontrollrum Sverige: 50,00 Hz

> *"Stamnätssimulatorn där norrlänningar badar bastu för minuspris och skåningar eldar parkettgolv."*

**Kontrollrum Sverige: 50,00 Hz** is a satirical web-based SCADA control-room game where you take the hot seat at **Svenska kraftnät** in Sundbyberg. Your mission: keep Sweden's synchronous power grid pinned to **50.00 Hz** through an entire Swedish winter without triggering a national blackout, getting fired by the Energy Minister on live TV, or having your 85-billion-SEK bottleneck vault confiscated by Brussels.

Supports instant **🇬🇧 English / 🇸🇪 Svenska** switching directly in the control room header.

---

## 🎮 Key Mechanics & Satirical Twists

- **Sacred `50.00 Hz` Grid Physics & National Power Sums:** Live sum of total Swedish Production (`MW`), total Swedish Consumption (`MW`), Net Cross-Border TSO Exchange (`MW`), and Active Reserves (`MW`), plus a real-time **Culprit Elområde Diagnostic** pinpointing which zone (`SE1–SE4`) is pulling frequency down or pushing it up.
- **Official 2026 SVK Reserve Cascade (`FCR-N`, `FCR-D`, `aFRR`, `mFRR`):** Modeled with Svenska kraftnät's 2026 MW volumes (`FCR-N ±226 MW`, `FCR-D +547/-528 MW`, `aFRR +97/-124 MW` expandable via PICASSO, and manual operator-dispatched `mFRR +1,300/-1,155 MW` per bidding zone).
- **6 Cooperating Neighboring TSOs:** Coordinate with **Statnett (NO)**, **Fingrid (FI)**, **Energinet (DK)**, **50Hertz (DE)**, **PSE (PL)**, and **Litgrid (LT)** via Nordic NBM/PICASSO pooling, bilateral **Mothandel** (countertrading), and legal **HVDC Nödeffekt (EPC)** emergency power.
- **SE1–SE4 & 1950s Trunk Bottlenecks (*Snitt 1, 2, 4*):** Watch cheap hydro/wind pile up in Luleå (`SE1`) while congested 1952 lines starve Malmö (`SE4`) during continental price spikes.
- **The Bottleneck Billions Paradox (*Flaskhalsintäkter*):** Price gaps between north and south automatically fill your SVK vault with billions of kronor. Fixing bottlenecks makes citizens happy — *and kills your biggest revenue stream!*
- **Karlshamnsverket (660 MW Heavy Oil):** Flip the guarded emergency switch in Blekinge when winter *Dunkelflaute* hits, burning 70,000 liters of heavy bunker oil per tick in fossil-free Sweden.
- **EU Flow-Based Matrix (*Flödesbaserad kapacitetsberäkning*):** Squeeze +15% capacity out of aging lines — until a black-box *"Icke-intuitivt flöde"* sends power backwards out of starving Skåne "to relieve a transformer in Belgium".
- **Försvarsmakten Radar Vetoes, SMR Ribbon-Cuttings & AI Datacenter Stampedes:** Navigate submarine radar vetoes on Baltic offshore wind, 1985 reactor valve vibrations, jellyfish in Ringhals cooling intakes, 15-minute *Kvartspris* shocks, and December 2026's 7-month *Anslutningsstopp*.

See [DESIGN_NOTES.md](./DESIGN_NOTES.md) for full research notes and design decisions.

---

## 🚀 Local Development

```bash
npm install
npm run dev
```

Build static bundle for GitHub Pages (`./dist`):

```bash
npm run build
```

## 🌐 Deployment (GitHub Pages)

Configured via [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) to build and publish automatically to **GitHub Pages** on pushes to `main`.
