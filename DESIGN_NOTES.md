# Kontrollrum Sverige: 50,00 Hz — Research, Ideas & Design Notes

> **Project Goal:** A fun, ironic web-based control-room simulation game where the player operates Sweden's national power grid (*Stamnätet*) from Sundbyberg, navigating real-world technical physics and satirical twists drawn from Swedish energy news (2024–2026).

---

## 1. Real-World Research Summary (Swedish Power Grid News, 2024–2026)

Our web research into the recent Swedish grid debate surfaced rich, real-world tensions that translate directly into game mechanics:

1. **The North–South Divide (SE1–SE4) & 1950s Trunk Lines (*Stamnätet*)**
   - Much of Sweden's 400 kV backbone was built in the 1940s–1950s.
   - **SE1 (Luleå) & SE2 (Sundsvall)** generate massive surpluses of cheap hydro and wind power.
   - **SE3 (Stockholm/Göteborg) & SE4 (Malmö)** consume the bulk of Sweden's electricity, while southern nuclear closures (Barsebäck 1–2, Oskarshamn 1–2, Ringhals 1–2) reduced local dispatchable power and grid inertia (*svängmassa*).
   - Transmission cuts (*Snitt 2* and *Snitt 4*) bottleneck north-to-south transfers, routinely causing extreme price spreads (e.g., single-digit or negative öre/kWh in SE1 while SE4 spikes past 500–1,000 öre/kWh).

2. **The 85 Billion SEK Bottleneck Vault (*Flaskhalsintäkter*) & The EU Battle**
   - Whenever price differences occur across congested zone borders, *Svenska kraftnät* (SVK) collects massive congestion revenues (*flaskhalsintäkter*) — reaching ~85 billion SEK sitting in accounts while households and southern industries struggle.
   - In 2025–2026, an intense political fight erupted when the EU Commission proposed claiming 25% of national bottleneck revenues for pan-European projects (prompting Energy Minister Ebba Busch to accuse Brussels of trying to *"steal Swedes' money"*), while SVK's General Director debated on *DN Debatt* (Nov 2026) whether rules could be challenged to return funds to southern consumers.
   - **Ironic Game Mechanic:** As SVK, **congested lines make you rich**. Upgrading the grid solves price spikes for citizens, *but destroys your primary income stream!*

3. **Flow-Based Capacity Calculation (*Flödesbaserad kapacitetsberäkning*, Oct 2024)**
   - Replaced fixed NTC limits across the Nordics with an algorithmic matrix aiming to squeeze more capacity out of existing wires.
   - Side effect widely debated in Swedish media: **"Icke-intuitiva flöden" (Non-intuitive flows)** — electricity occasionally flowing *from* an expensive deficit zone *to* a cheaper zone just to relieve a mathematical constraint elsewhere in the coupled European market.

4. ***Dunkelflaute*, German Price Contagion & *Hansa PowerBridge***
   - Cold, dark, windless high-pressure weather (*Dunkelflaute*) crashes wind/solar across Northern Europe simultaneously.
   - Because Germany lacks internal bidding zones, northern German deficits pull power out of SE4 via subsea cables, importing continental price spikes into Skåne. Sweden even rejected the planned *Hansa PowerBridge* cable (June 2024) over Germany's refusal to split its price zones.

5. **Karlshamnsverket — The Fossil Backup Paradox**
   - Pride of fossil-free Sweden: an oil-fired thermal reserve plant in Blekinge (SE4) burning tens of thousands of liters of heavy oil per hour during winter crunches or nuclear maintenance outages.

6. **Kvartspris (15-Minute Pricing) & Effektavgifter (Peak Power Tariffs)**
   - Rollout of 15-minute Nord Pool spot pricing and punitive monthly peak-load network tariffs (*effektavgift*), turning simultaneous use of an EV charger, sauna, and Christmas ham oven into tabloid horror stories (*"Chocknotan!"*).

7. **Offshore Wind vs. *Försvarsmakten* & Municipal Vetoes**
   - In Nov 2024 and through 2026, the government rejected over a dozen massive Baltic Sea offshore wind parks because the Armed Forces (*Försvarsmakten*) warned turbines degrade radar/submarine warning times. Onshore wind meanwhile hits municipal vetoes (*kommunalt veto*).

8. **SMR Nuclear Promises vs. Aging Reactor Valves**
   - Political fanfare and ribbon-cuttings for Small Modular Reactors (SMRs) and coastal law changes — delivering 0 MW today ("Ready around 2038!") while Oskarshamn-3, Forsmark, or Ringhals risk unscheduled winter valve/turbine maintenance at the worst possible hour.

9. **Green Industry Megaprojects & The Dec 2026 Connection Moratorium (*Anslutningsstopp*)**
   - Explosion of grid connection applications from AI hyperscale data centers, battery plants (shadowed by Northvolt's Chapter 11 restructuring), and green steel (*Stegra* in Boden), culminating in SVK announcing a temporary 7-month connection pause (*anslutningsstopp*) for large power users in December 2026.

---

## 2. Game Concept & Core Loop

- **Title:** **KONTROLLRUM SVERIGE: 50,00 Hz**
- **Role:** Chief Shift Operator at *Svenska kraftnät's* national control room in Sundbyberg.
- **Language Support:** Full instant toggle between **English (EN)** (with iconic Swedish terms explained) and **Svenska (SV)** (full razor-sharp domestic satire), defaulting to English so anyone can jump right in.
- **Aesthetic:** Retro-modern Nordic SCADA Control Room — dark slate console panels, glowing vector map of SE1–SE4 with animated MW flow particles, analog/digital `50.00 Hz` frequency gauge, physical-feeling toggle switches with protective flip covers (for Karlshamnsverket and MFK blackouts), and a live **KVÄLLSPRESSEN** tabloid news ticker.

### Core Simulation Variables
| Metric | Range / Target | Failure Condition / Role |
|---|---|---|
| **Grid Frequency (`Hz`)** | Target `50.00 Hz` (`49.50–50.50 Hz`) | Driven by `(Total Generation - Total Load - Net Export) / Grid Inertia`. Staying `< 49.50 Hz` or `> 50.50 Hz` overloads protection relays -> **RIKSTÄCKANDE STRÖMAVBROTT (Blackout / Game Over)**. |
| **Zonal Spot Prices (`SE1–SE4`)** | `-25` to `1,500+ öre/kWh` | Calculated dynamically from zonal surplus/deficit and corridor bottlenecks (*Snitt 1, 2, 4*). High SE3/SE4 prices tank Public Approval. |
| **Public Approval (*Folkets Tålamod*)** | `0% – 100%` | Drops when SE3/SE4 spot prices spike, when *Effektavgift* shocks hit households, or if you trigger rolling brownouts (*MFK*). At `0%`, the Energy Minister fires you on live TV (**Game Over**). |
| **EU / ACER Compliance** | `0% – 100%` (Fury / Audit Risk) | Throttling export cables to Germany ("fake maintenance") or hoarding bottleneck cash angers Brussels, triggering massive EU fines or forced market coupling! |
| **Bottleneck Vault (*Flaskhalskassan*)** | Billions of SEK (`Mdr kr`) | Grows automatically whenever North–South lines hit 100% congestion and zone prices diverge! Spent on FCR ancillary services, Karlshamn oil, *Elstöd* handouts, and grid/power investments. |
| **Hydro Reservoirs (*Vattenmagasin*)** | `0% – 100%` | Norrland hydro is your fast, clean balancing tool — over-draining it early leaves you helpless during January's *Dunkelflaute*. |

### Interactive Systems
1. **Zonal Map & Corridor Monitor:** Live SVG map of Sweden showing SE1, SE2, SE3, SE4, corridor utilization (*Snitt 1: SE1→SE2*, *Snitt 2: SE2→SE3*, *Snitt 4: SE3→SE4*, and *Kontinentalkabeln: SE4↔DE*), weather fronts, and plant statuses.
2. **Dispatch Console:**
   - **Vattenkraft (SE1 & SE2):** Smooth MW throttle sliders (consumes reservoir level).
   - **Kärnkraft (SE3 — Forsmark, Ringhals, Oskarshamn-3):** Baseload + inertia switches; can suffer surprise maintenance faults requiring repair crews or risky thermal overrides.
   - **Karlshamnsverket (SE4 Oil Reserve):** Emergency guarded switch (+660 MW in SE4, burns cash & emits satirical tabloid headlines).
   - **Vindkraft Curtailment:** Option to feather turbines during storms when negative prices & `>50.30 Hz` over-frequency threaten the grid.
3. **Market & Policy Tricks ("Sundbyberg Switchboard"):**
   - **Flow-Based Algorithm (*Flödesbaserad modell*):** +18% corridor transfer capacity, *but* risks random *"Icke-intuitiva flöden"* spasms!
   - **Throttle German Cable (*"Tekniskt underhåll på Östersjökabeln"*):** Protects SE4 from European price contagion, spikes EU/ACER anger.
   - **15-Min *Kvartspris & Effektavgift* Surge:** Forces households to unplug saunas & EVs (-15% residential demand), hurts Public Approval.
   - **Rolling Brownout (*MFK — Manuell Förbrukningsfrånkoppling*):** Last-resort load shedding per zone to save `50.00 Hz`.
   - **Secret *Elstöd* Payout:** Spend 12 Mdr kr from the Bottleneck Vault to buy back +22% Public Approval ("classified for 20 years").
4. **Connection Queue & Investments (*Anslutningskön & Nätplan*):**
   - Approve, reject, or slap a **7-Month Moratorium (*Anslutningsstopp*)** on AI data centers, green steel plants, and distressed giga-battery factories.
   - Invest Bottleneck Billions into *NordSyd-paketet* line upgrades, Baltic Offshore Wind (risking a *Försvarsmakten* radar veto!), SMR press conferences, or battery storage (BESS) for automatic FCR frequency damping.
5. **5-Stage Scenario Campaign ("Vintern Från Helvetet") + Endless Mode:**
   - Progress through 5 escalating chapters from October autumn storms, November datacenter mania, December *Julskinke-toppen* (Christmas peak), January *Dunkelflaute*, and February's EU Summit showdown — plus an optional Endless Shift mode after victory.

---

## 3. Technical Stack & Deployment Decisions

- **Framework:** Vite + React 19 + TypeScript + Tailwind CSS v4 (zero external runtime dependencies that require servers; synthesized Web Audio API sound effects for SCADA clicks, alarms, and stamps).
- **Static Hosting Compatibility:** `base: './'` in `vite.config.ts` so all asset URLs work reliably under GitHub Pages project URLs (`https://nytamin.github.io/power-grid/`) as well as local openings or custom domains.
- **GitHub Pages CI/CD:** `.github/workflows/deploy.yml` triggered on pushes to `main`, building `./dist` and deploying directly via `actions/upload-pages-artifact@v3` and `actions/deploy-pages@v4`.


---

## 4. Iteration 2 — Real SVK Reserve Volumes (2026), Culprit Diagnostics & Neighboring TSO Cooperation

### A. Official Svenska kraftnät 2026 Reserve Volumes (`svk.se`)
Sweden holds a **37.75%** distribution key (*fördelningsnyckel*) of the Nordic synchronous area in 2026. The game implements all four frequency reserve tiers using SVK's published 2026 base volume requirements:

| Reserve Tier | 2026 SVK Volume (Sweden) | Activation Trigger & Game Role |
|---|---|---|
| **FCR-N** (*Normaldrift*) | **±226 MW** | Automatic proportional response within `49.90–50.10 Hz` (100% active at `49.90` or `50.10 Hz`). Contains everyday load/wind noise. |
| **FCR-D Upp** (*Störning upp*) | **+547 MW** | Automatic linear disturbance response from `49.90 → 49.50 Hz` (dimensioned for reference fault such as Oskarshamn 3). |
| **FCR-D Ned** (*Störning ned*) | **-528 MW** | Automatic linear disturbance response from `50.10 → 50.50 Hz` (dimensioned for sudden HVDC export trip / storm surge). |
| **aFRR** (*Automatisk återställning*, PICASSO) | **+97 MW / -124 MW** *(expands to **+240 / -290 MW** with Nordic NBM/PICASSO pooling)* | Automatic integral controller (AGC) that ramps tick-by-tick to drive frequency back toward `50.00 Hz` and relieve FCR-N. |
| **mFRR** (*Manuell återställning*, MARI / EAM) | **+1,300 MW / -1,155 MW** | **Operator-activated** per bidding zone (`SE1–SE4`)! Player manually calls up/down mFRR bids to relieve saturated FCR/aFRR and fix regional imbalances. |

### B. National Production/Consumption Sum & Zonal Frequency Culprit Indicator
- **National Power Ledger:** Top-level real-time sum of **Σ Swedish Production (MW)**, **Σ Swedish Consumption (MW)**, **Σ Net Cross-Border TSO Flow (MW)**, **Σ Active Reserves (MW)**, and resulting **System Imbalance (MW)**.
- **Elområde Frequency Culprit (`SE1–SE4`):** Whenever frequency deviates from `50.00 Hz`, the SCADA telemetry identifies *which bidding zone* is the primary driver (comparing each zone's unexpected generation/load/export delta and deficit/surplus) and highlights both the zone on the Sweden map and the exact cause on the Frequency Gauge.

### C. Simulation Pacing
- Slowed down simulation clock for deliberate control-room decision-making: **Pause (`0x`)**, **Calm (`0.5x` = 4.2s/tick)**, **Normal (`1x` = 2.5s/tick)**, and **Fast (`2x` = 1.25s/tick)**, with gentler per-tick resource slopes.

### D. Cooperating External TSOs & Cross-Border Tools
Sweden is interconnected with six countries and cooperates closely across the Nordic Synchronous Area and Baltic/Continental HVDC links:
1. **🇳🇴 Statnett (Norway — `3,700 MW` AC ties to SE1/SE2/SE3):** Synchronous Nordic partner. Supports **Mothandel (Countertrading)** & hydro balancing swaps (`±600 MW`) to relieve *Snitt 2* and support SE3.
2. **🇫🇮 Fingrid (Finland — `2,000 MW` North AC incl. *Aurora Line* to SE1 + `1,200 MW` *Fenno-Skan 1 & 2* HVDC to SE3):** Synchronous Nordic partner. Supports **Fenno-Skan Mothandel / Olkiluoto-3 assistance** and mutual emergency sharing.
3. **🇩🇰 Energinet (Denmark — `1,500 MW` *Öresund* AC to SE4 + `715 MW` *Konti-Skan 1 & 2* HVDC to SE3):** Bridges Nordic and Continental grids; supports wind transit countertrading and **HVDC Nödeffekt (EPC)** into SE3/SE4.
4. **🇩🇪 50Hertz / TenneT (`600 MW` *Baltic Cable* HVDC to SE4)**, **🇵🇱 PSE (`600 MW` *SwePol Link* HVDC to SE4)**, and **🇱🇹 Litgrid (`700 MW` *NordBalt* HVDC to SE4):** `1,900 MW` combined southern HVDC links. Normally pull power south during continental *Dunkelflaute*, but cooperating via **HVDC Nödeffekt (Emergency Power Control)** or **Countertrading** lets SVK legally curb/reverse flows without provoking unilateral EU ACER fines (at a financial settlement cost + TSO Goodwill).


---

## 5. Iteration 3 — Deep-Cut Swedish Grid Comedy, Memes & Real Incidents (2021–2026)

A second web scan turned up even more absurd, true-to-life Swedish electricity lore to weave into gameplay:

1. ***Sydvästlänken* — Delayed 22 Times & All 570 Cable Joints Dug Up**
   - SVK's flagship Hallsberg–Hörby HVDC link (meant to compensate for closing Barsebäck) had its inauguration postponed **22 times** over ~7 years due to French converter software bugs and underground flashovers requiring **all 570 buried cable joints** to be excavated and replaced.
   - *In-Game:* Upgrade project *"Gräv upp alla 570 kabelskarvar på Sydvästlänken (igen)"* (+750 MW on *Snitt 4*).

2. **The Vacuum Cleaner in the Snow, Wool Long-Johns (*Ullunderställ*) & *"Inte direkt kaffepengar"***
   - Iconic 2022–2026 political meme cycle: campaigning in a snowy field holding a vacuum cleaner ("households shouldn't have to skimp on everyday chores!"), followed immediately by government energy-saving appeals to wear *ullunderställ* and shower smart, plus delayed *Elstöd* payouts where *Försäkringskassan* "searched for the wallet with a magnifying glass" and tiny payouts were defended as *"inte direkt kaffepengar"*, alongside dueling *"Putinpriser"* vs *"Rödgröna röran"* blame games.
   - *In-Game:* New **"Ministerns Pressrum" (Political Spin Soundboard)** with cooldown actions (*Dammsugar- & Ullunderställskampanj*, *Skyll på Putinpriser / Förra Regeringen*, and *14,50 kr Elstöd — "Inte direkt kaffepengar!"*).

3. **Agency Civil War: *Energimarknadsinspektionen (Ei)* vs. *Svenska kraftnät* & `10,000 €/MWh` mFRR Spikes**
   - In 2025–2026, SVK's automated 15-minute balancing transition triggered grotesque imbalance price spikes (up to €10,000/MWh) that terrified wind producers, while regulator *Ei* openly threatened fellow state agency *SVK* with penalty fines (*vite*) over delays joining the EU *MARI* platform.
   - *In-Game:* Crisis telex *"Myndighetskrig! Ei hotar SVK med vite över MARI & 10 000 €/MWh!"*.

4. **CheckWatt Garage-Battery Gold Rush → "Biltemakorv" Crash**
   - Tens of thousands of homeowners installed residential batteries expecting 2023-era FCR-D windfalls, saturating the reserve market until payouts collapsed — now parodied via a crisis where 40,000 garage batteries receive a buggy midnight OTA firmware update and oscillate in unison, plus an AI therapy datacenter applicant for depressed battery owners.

5. **Solar Villa Owner Revolt (2026–2027) & Elnätsbolag Tariff Confusion**
   - Removal of the 60-öre microproducer tax credit (Jan 1, 2026) followed by *Ei* scrapping the feed-in network fee exemption (for Jan 1, 2027) during frequent negative spot prices — meaning solar roof owners risk *paying* to export power, while *Ellevio*, *Vattenfall*, and *E.on* flip-flop on household *effektavgifter* (Ellevio scrapping its villa peak fee mid-2026 while others keep arcane formulas).
   - *In-Game:* Solar Roof Revolt dilemma + *"Kvantdator för att tolka Ellevio/E.on/Vattenfalls nätfaktura"* project.

6. **Shadow-Fleet Anchor Dragging in the Baltic Sea (*NordBalt / Estlink*)**
   - Real Baltic subsea cable incidents where cargo vessels "accidentally" dragged heavy anchors across power and telecom links.
   - *In-Game:* Crisis telex where a rusty freighter drags an anchor across *NordBalt (700 MW)*, suddenly tripping export load and jolting grid frequency.

7. **Golden Eagles (*Kungsörn*), Municipal Vetoes, Substation Voles (*Åkersork*) & Foil Balloons**
   - Wind parks felled by a single golden eagle territory or municipal vetoes, and 400 kV substations shorted out by a determined rodent or stray children's birthday foil balloon.
   - *In-Game:* New crisis dilemmas and rotating **Radio Sundbyberg / Kvällspressen** ambient headlines.


---

## 6. Iteration 4 — "More is More!": Weather Fronts, Christmas Peaks & Swedish National Events ("TV-Tablån i Sundbyberg")

Real power grid operators monitor national TV schedules, holidays, school holidays, and severe weather fronts because cultural synchronization creates huge, sudden load ramps ("TV pickups") and regional demand migrations:

### A. Live National Events & Severe Weather Calendar (*Rikskalendern & TV-Tablån*)
Each event dynamically modifies **per-zone consumption (`SE1–SE4` MW)**, **generation multipliers** (e.g. blade icing, boxing-day hurricane winds, spring-winter solar surge), or **trunk line limits** (*Snitt 2* wet-snow icing), while a **Next Upcoming Event Forecast** lets the operator pre-position hydro, mFRR, and neighbor TSO *Mothandel*:

1. **🕯️ Lucia-Morgon & Lussebulls-Chocken:** 3.2 million ovens baking saffron buns at 07:00 in pitch darkness (`+1,400 MW` across SE1–SE4).
2. **📺 Julafton kl. 15:00 — *Kalle Anka*-Stiltjen → kl. 16:00 Julbordssmällen:** Calm dip while everyone watches Donald Duck, followed at 16:00 sharp by a violent **`+2,550 MW` Christmas ham, Janssons frestelse, sauna & dishwasher surge**!
3. **🌬️ Annandagsstormen ("Julstormen Johannes"):** Boxing Day hurricane (`98%` wind output + rural tree-fall load drops = dangerous `>50.40 Hz` over-frequency test!).
4. **🎆 Nyårsafton & Tolvslaget:** Hot tubs (*spabad*), patio heaters, and lobster gratins surging (`+1,500 MW`) right before midnight fireworks.
5. **❄️ Underkylt Regn & Blötsnö-Kaos:** Blade icing slashes northern/central wind output by `-42%` ("de-icing heaters draw more power than the turbines generate!") and derates *Snitt 2* by `-15%`.
6. **🥶 Arktisk Köldsänka (-41,6°C i Nikkaluokta):** Heat pumps hit their physical limit and resistive backup heaters (*elpatroner*) click on simultaneously across Sweden (`+2,700 MW`).
7. **🎿 Sportlovet (v. 7–9) — Elbilskaravanen mot Fjällen:** Regional demand migration! 280,000 electric SUVs fast-charge northward along E4/E45 while 95,000 mountain cabin saunas and boot-dryers (*pjäxtorkar*) in `SE2` & northern `SE3` add `+1,850 MW` upstream of *Snitt 2*!
8. **🎤 Melodifestivalen Final i Strawberry Arena:** Solna (`SE3`) pyrotechnics, LED floors, popcorn microwaves, and the legendary *Carola-fläkt* wind machine add `+1,450 MW` in SE3/SE4!
9. **⚽ Fotbollsrysare: Sverige–Danmark (Halvtid & Straffar!):** Classic control-room TV pickup — 2.4 million simultaneous halftime kettle boils, fridge openings, and toilet flushes (spiking municipal water pumps!) inject a sudden `+2,050 MW` step load!
10. **🏃 Vasaloppsmorgon & Vallajärns-Toppen:** Early Sunday spike in `SE2/SE3` (`+1,100 MW`) from 15,800 waxing irons (*vallajärn*) and 3 million pots of boiling blueberry soup.
11. **🌮 Fredagsmys & Synkron Tacos-Stekning kl. 17:45:** Nationwide induction-stove mince frying + EV home-arrival charging (`+1,500 MW`).
12. **☀️ Vårvinter-Solchock:** Clear `-5°C` sunny noon where 250,000 villa solar roofs dump `+2,100 MW` uncontrolled solar into `SE3/SE4`, driving minus prices!

### B. New Festive/Cultural Dilemmas, Projects & Applicants
- **Dilemmas:** *Gävlebocken Burning Under the 400 kV Line*, *Melodifestivalen Carola Wind-Machine Stuck at Max RPM*, *4,200 Sportlov EVs Stranded in a Malung Blizzard Queue*, and *Sweden–Denmark Penalty Shootout TV-Pickup*.
- **Projects:** *"Arne Weise-AI: SVT Tablå-Kopplad Lastprediktor"* (cushions national cultural demand spikes by 35%) and *"Glykol- & Helikopteravisning för Nedisade Vindkraftsblad"* (prevents freezing-rain wind icing losses).
- **Applicants:** *Sälens Mega-Snökanon & Uppvärmda Afterski-Pooler* (`490 MW`) and *Gävlebockens AI-Laserförsvar mot Pyromaner* (`290 MW`).


---

## 7. Iteration 5 — 16:9 Single-Screen Cockpit Redesign

Browser inspection at `1440×810` and `1280×720` revealed the stacked multi-panel layout reached `2,036 px` tall (~2.5× viewport height), leaving vertical void above the Sweden SVG map and pushing the map and news wire below the fold.

### Key UX & Layout Changes
1. **True `100vh` Zero-Scroll 16:9 Cockpit (`lg:h-screen lg:overflow-hidden`):**
   - Consolidated the 4 separate top full-width bars into a `41 px` command header + a `100 px` unified telemetry deck combining `50.00 Hz`, the National Power Equation (`Σ Production`, `Σ Demand`, `Σ TSO Net`, `Σ Reserves`, `Net Drift`), all 5 Macro KPIs (`Vault`, `Public`, `TSO`, `EU Fury`, `Hydro`), and the clickable `SE1–SE4` Culprit Zone diagnostic strip.
2. **Tabbed Left Operator Console (`Generation | Reserves | Policy & PR`):**
   - Replaced 4 vertically stacked left cards (`1,386 px`) with 3 focused tabs plus an always-visible 1-line Quick Reserve & instant `mFRR` strip so primary hydro/wind/nuclear/Karlshamnsverket controls fit completely above the fold.
3. **Full-Height Sweden Map + Integrated Weather & Event Radar:**
   - Moved active weather, active/upcoming national events, and a compact `⚡ Drill Event` dropdown directly into the top of the center map card, and scaled the Sweden + 6-TSO SVG map dynamically (`h-full max-h-full w-auto`) to eliminate the vertical void.
4. **Pinned Bottom Breaking News Bar + Expandable Drawer & Quick-Guide Modal:**
   - Replaced the buried bottom news grid and manual tab with an always-visible `32 px` bottom breaking-news ticker (with an upward `News Log` history drawer) and a header `How to Play / Manual` modal.


---

## 8. Iteration 6 — 22+ Creative Upgrades, Multi-Outcome Risk/Twists & Hide Finished Controls

### A. 3-Tier Upgrade Catalog (1.2 Mdr Quick Hacks → 42 Mdr Moonshots)
Expanded `INITIAL_PROJECTS` across three distinct cost/duration tiers:
1. **Cheap & Quick Hacks (`1.2–4.5 Mdr`, `2–5 ticks`):** *IKEA Allen-Key Pylon Tightening*, *Warm Cinnamon Buns to ACER*, *Biltema Turbocharger on Karlshamnsverket (+260 MW)*, *Remote Norrland Sauna Thermostats*, *4,000 Beaver Dam Engineers*, *SMHI Cloud-Seeding*, *Vibe-Coded AI mFRR Trading Bot*, *Falu-Red Cottage Pylons*, *96 km Gotland Extension Cord*, and *Skövde Expired-Falukorv Biogas Peaker*.
2. **Mid-Tier Engineering (`5.5–18.0 Mdr`, `7–16 ticks`):** *Invoice Quantum Computer*, *Systembolaget Cooler Heat Recovery*, *Arne Weise-AI*, *Vasaloppet Piezoelectric Ski Tracks*, *Military Radar Package*, *Helicopter Hot-Glycol De-Icing*, *Line-Cooling Drone Swarm*, *Anti-Belgium Flow-Based Firewall*, *Sydvästlänken 570 Cable Joints*, *1985 Nuclear Valves*, *E4 Median Underground HVDC*, *600 MW BESS*, *Kiruna Iron-Mine Pumped Hydro*, *Coastal SMR Ribbon-Cutting*, *Baltic Offshore Wind*, and *NordSyd-paketet*.
3. **Megaprojects & Moonshots (`22.0–42.0 Mdr`, `17–26 ticks`):** *Kattegat Artificial Energy Island*, *Baltic Smart Phase-Shifter Ring*, *Rebuild Barsebäck 3 Disguised as a Giant Blue-Yellow IKEA (+2,200 MW in SE4)*, *Ringhals 5 & 6 Twin Reactors (+2,800 MW)*, *800 kV "Big Norrland Pipe" (eliminates all bottlenecks — and kills 85% of SVK's bottleneck revenues!)*, and *Esrange Orbital Space-Mirror (+2,400 MW 24/7 solar to Skåne)*.

### B. Multi-Outcome Resolution (`completed` | `twisted` | `failed` | `vetoed`) & Hide Controls
- Each upgrade displays its `%` twist/failure risk upfront and resolves through `resolveProjectOutcome` ([projectResolver.ts](file:///d:/git/power-grid/src/engine/projectResolver.ts)): e.g. upside-down BILLY manuals disassembling pylons, shipping fermented *surströmming* to Brussels, hacked `128°C` Kiruna saunas, clouds raining on Finland instead of Luleälven, AI bots buying 40,000 tons of Estonian turnips, cooling drones migrating to Mallorca with Whooper Swans, plywood SMR mockups, shoppers moving into "IKEA Barsebäck" demanding meatballs, or Esrange popping every cornfield in Ystad into popcorn.
- Finished upgrades display their outcome note on the card with a **`[✕ Hide / Dölj]`** button, plus a top **`Hide finished (N)` / `Show hidden (N)`** toolbar and 5 category filter pills (`All`, `⚡Cheap`, `🔌Grid`, `⚛Power`, `🔋Flex`).


---

## 9. Iteration 7 — 400-Run Monte Carlo Simulation Analysis, Rebalancing & 6 Situational Events

We built a fast headless Monte Carlo benchmark ([scripts/simulate.ts](./scripts/simulate.ts), runnable via `npm run sim`) testing **100 runs × 4 operator archetypes = 400 full campaigns** (`AFK_COFFEE`, `CASUAL_REACTIVE`, `SKILLED_SVK`, `GREEDY_HOARDER`).

### A. What the Baseline 400 Runs Revealed
1. **Unwinnable January *Dunkelflaute* Wall (`SKILLED_SVK` 0% Win Rate, 100% `lost_blackout_low` at Avg Tick 125):**
   - At `1.30x` winter demand (`26,855 MW`) + `-3,150 MW` net exports (`30,005 MW` total need), even 100% Hydro (`15,400 MW`) + 100% Nuclear (`6,900 MW`) + 7% Wind (`980 MW`) + Karlshamnsverket (`660 MW`) = `23,940 MW` left an unbridgeable structural deficit whenever any national event or reactor outage overlapped.
   - *Real-world missing piece:* Municipal winter **Kraftvärme (District Heating CHP co-generation)** in Stockholm, Göteborg, Malmö, and Mälardalen automatically ramps up when outdoor temperatures fall, and Norway (`Statnett`) exports more mountain hydro when Nordic spot prices spike.
2. **Chapter 1 Tutorial Storm Insta-Kill (`AFK_COFFEE` 99% `lost_blackout_high` at Tick 22):**
   - Autumn storm wind jumped to 94% while continental export pull dropped to 0.15 (trapping cheap wind domestically instead of exporting it), slamming unattended grids to `51.20 Hz` within seconds.
3. **Cosmetic Hydro Reservoirs (`min = 73.3%`, `end = 80.8%`):**
   - Winter reservoir drain was far too gentle, meaning players never experienced spring reservoir scarcity.
4. **Infinite *Elstöd* Cheese & Zero Political/EU Losses (`0%` `lost_fired_public` / `lost_fired_eu`):**
   - *Classified Elstöd* had no cooldown, and hoarding 100+ billion SEK in the SVK Bottleneck Vault while southern households paid 800+ öre/kWh carried no political penalty.

### B. Rebalancing Applied & 6 New State-Triggered Situational Dilemmas
- **Physics & Economy Fixes:**
  - Added automatic **Winter *Kraftvärme* (CHP) Co-Generation** (up to `~1,060 MW` across `SE3` & `SE4` during deep cold) + realistic Norwegian winter hydro support and storm wind exports.
  - Doubled winter **Hydro Reservoir drain** so heavy hydro usage pulls reservoirs down from `80%` toward `20%–35%` by February.
  - Added a **16-tick *Försäkringskassan* processing cooldown** on *Elstöd* handouts, a **Vault-Hoarding Outrage** penalty (`>80 Mdr` hoarded while southern prices hurt), and sharper EU ACER anger (`+1.45/tick`) on unilateral export-cable throttling.
- **6 New Situational (Condition-Triggered) Events (`SITUATIONAL_DILEMMAS`):**
  1. **`minuspris_bastu_bonanza` (`frequencyHz >= 50.28 Hz`):** *"National Waffle & Sauna Hour!"* vs dumping free storm wind to Oslo & Helsinki.
  2. **`reservoir_low_volvo240` (`hydroReservoirPct <= 26%`):** Reservoirs so empty a sunken **1986 Volvo 240** appears on the Suorva dam bed (starts on the first try!).
  3. **`vault_hoard_scrooge` (`bottleneckMdr >= 90 Mdr` & `SE4 >= 250 öre`):** Tabloids photoshop the SVK chief as Scrooge McDuck diving into 90 billion SEK.
  4. **`karlshamn_oil_armada` (`oilBurnedLiters >= 700,000 L`):** Kayakers & CNN outside Karlshamnsverket pier; Stureplan PR agency offers to rebrand bunker oil as *"Vintage Bio-Dinosaur Smoothie"*.
  5. **`price_divide_tractor_blockade` (`SE4 - SE1 >= 420 öre`):** 400 Skåne tractors blockade the E6 demanding domestic countertrading.
  6. **`acer_arlanda_raid_warning` (`euFury >= 72%`):** ACER inspectors land at Arlanda — settle & open cables, or gamble 50/50 hiding maintenance binders under the Sundbyberg office sauna stove!

### C. Post-Rebalance 400-Run Verification Results
| Archetype (100 runs each) | Before Win % | After Win % | Outcome Breakdown (After) | Min Reservoir | Situational Events Triggered |
|---|---|---|---|---|---|
| **`AFK_COFFEE`** | `0%` | **`0%`** | `43%` High-Hz Trip, `57%` Low-Hz Blackout | `73.8%` | Waffle Hour (`85%`) |
| **`CASUAL_REACTIVE`** | `1%` | **`62%`** | `62%` Win, `31%` Blackout, `7%` Fired by Public | **`32.6%`** | Volvo 240 Dam (`42%`), Tractor Blockade (`100%`), CNN Oil (`100%`) |
| **`SKILLED_SVK`** | `0%` | **`100%`** | `100%` Win (`minFreq = 49.4 Hz`, tense!) | **`29.4%`** | Tractor Blockade (`100%`), Scrooge Vault (`74%`), Volvo 240 (`7%`) |
| **`GREEDY_HOARDER`** | `0%` | **`0%`** | **`46%` EU ACER Takeover**, `54%` Blackout | `57.5%` | ACER Arlanda (`100%`), Scrooge Vault (`100%`) |


---

## 10. Iteration 8 — GUI Unslop Pass (Sundbyberg Night-Shift Control Desk)

Applied the 9-pass `unslop` design system (CC-BY-4.0, Damir Sokolovsky `@heydamir`) across the entire 16:9 game interface while keeping every satirical feature, interactive switch, and single-screen layout fit:

- **Direction:**
  - **Product:** Satirical grid-control simulator operating Sweden's national transmission network (`SE1–SE4`) at `50.00 Hz` through winter crises and political theatre.
  - **Character:** `Exact, deadpan, nocturnal` — serious Nordic utility instrumentation delivering absurd Swedish energy comedy with a straight face.
  - **World:** Svenska kraftnät's night-shift national control desk in Sundbyberg: matte graphite neutral ramp (`#0f0f10` canvas, `#141415` panels, `#19191b` cards, `#232325` active controls, `#0b0b0c` recessed instrument wells), `8%` hairlines, three text roles (`#ededed`, `#a1a1a6`, `#85858b`), `IBM Plex Sans` + `IBM Plex Mono` (`tabular-nums`, weights 400–600), and one high-voltage signal amber accent (`#eab308`) alongside toned-down semantic indicators.
  - **Moments:** (1) Luminous **Sweden `SE1–SE4` & Neighboring TSOs transmission schematic** encoding zonal spot-price stress, MFK load-shedding hatch patterns, and directional power flows; (2) Calibrated **`50.00 Hz` linear synchroscope instrument** with FCR-N (`49.9–50.1 Hz`) and FCR-D (`49.5–50.5 Hz`) containment bands.
  - **Signature:** Engraved physical **control-desk keycaps** (`.desk-keycap`: `Space`, `Q–R`, `1–3`, `K`, `P`, `H`, `N`) and tactile hardware faders/switches.


---

## 11. Iteration 9 — Per-Zone SE1–SE4 Production & Large-Consumer Curtailment Sliders

- **4 Zonal Production Sliders (`SE1–SE4`, `5%–100%`):** Split controllable generation into four independent bidding-zone faders (`SE1 · Luleälven`, `SE2 · Indalsälven`, `SE3 · Central hydro & CHP`, `SE4 · South hydro & CHP`). High southern dispatch (`>55%` in `SE3`/`SE4`) ramps local bio-CHP and peaking turbines directly south of `Snitt 2`/`Snitt 4` bottlenecks (with marginal fuel cost), while low dispatch (`<40%`) curtails local wind alongside hydro.
- **4 Zonal Large-Consumer Demand Sliders (`SE1–SE4`, `20%–100%`):** Added dedicated per-zone large-consumer load caps (`SE1` mines & AI server halls `62%` industrial share, `SE2` pulp & smelters `48%`, `SE3` heavy manufacturing `34%`, `SE4` chemical & ports `32%`, plus `100%` of newly connected industrial applicants). Forcing large consumers below `100%` immediately reduces zone and national consumption, relieves `Snitt` congestion, and triggers interruption compensation (`-0.11 Mdr/1,000 MW/t` past a `250 MW` flex deadband) plus union/industry approval strain.
- **Coupled Nord Pool Merit-Order Pricing:** Upgraded `SE1–SE4` spot-price calculation so water value (`vattenvärde` rising as reservoirs drain), marginal dispatch throttle, wind penetration, uncongested `Snitt` price convergence, congested `Snitt` price splitting, and industrial demand curtailment all realistically shift clearing prices (`öre/kWh`) in real time.


---

## 12. Iteration 10 — Monetary Loop, Overproduction Costs, Winter Mandate Goals & Operator Handbook

- **Full Live P&L Cashflow (`CashflowBreakdown`):**
  - *Revenues:* Grid transmission tariff (scales with actually served demand `totalDemandMW`) + bottleneck spread revenue (`Snitt 1/2/4` & EU export spreads).
  - *Expenses:* Overproduction & dumping cost (uncompensated surplus `>240 MW`, negative spot prices `<0 öre`, and actively pushing `SE1`/`SE2` hydro `>62%` into already-congested northern `Snitt`s), marginal southern peak CHP/turbine fuel (`SE3`/`SE4` `>58%`), Karlshamnsverket bunker oil (`-0.24 Mdr/t`), EU Art. 13 wind curtailment compensation, ancillary reserves (`mFRR`, `FCR-D`, `Mothandel`, `HVDC EPC`), and large-consumer curtailment compensation.
  - *The Core Economic Trade-Off:* Pushing production high lowers public spot prices (`öre/kWh`) and boosts Public Approval, **but** drains the treasury and hydro reservoirs. Treasury starts at `46.0 Mdr SEK`, allows emergency *Riksgälden* debt below `0 Mdr`, and triggers **`lost_bankrupt`** (*Riksrevisionen* receivership + 4 new politician press excuses) at **`-15.0 Mdr SEK`**.
- **4 Winter Mandate Goals & Operator Grade (`S / A / B / C / D / F`):**
  - Tracked live in the header `Goals` / `Mål` popover (alongside full per-tick P&L) and graded on Spring Thaw: `50.00 Hz uptime >= 75% (±0.20 Hz)`, `Avg SE4 <= 380 öre/kWh`, `>= 4 modernized grid upgrades`, and `Fiscal solvency >= 12 Mdr SEK`.
- **500-Run Monte Carlo Verification (`5 archetypes × 100 runs`):**
  - `AFK_COFFEE`: `0%` wins (`65%` low-Hz blackout, `35%` high-Hz trip).
  - `OVERPRODUCER_POPULIST`: `0%` wins (`19%` **Bankrupt**, `64%` reservoir-exhaustion blackout, `17%` high-Hz trip; avg `58.1 Mdr` wasted on overproduction while holding cheap `333 öre` SE4 and `77%` public approval).
  - `CASUAL_REACTIVE`: `54%` wins (`35%` Fired by Public, `10%` Blackout, `1%` Bankrupt; grades `A: 5, B: 8, C: 17, D: 24, F: 46`).
  - `SKILLED_SVK`: `100%` wins (`S: 5, A: 28, B: 64, C: 2, D: 1`; min vault `10.1 Mdr`, end vault `29.8 Mdr`).
  - `GREEDY_HOARDER`: `0%` wins (`52%` EU ACER Takeover, `48%` Blackout).
- **Expanded 3-Tab Operator Handbook (`H`):** Added *Goals & trilemma*, *Economy & pricing strategy* (explaining the overproduction trap, bottleneck paradox, and industrial curtailment tactics), and *Reserves & shortcuts*.
