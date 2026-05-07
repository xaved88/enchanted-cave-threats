import { useState, useMemo, useEffect } from "react";

const BOSS_FLOORS = new Set([25, 50, 80, 100]);
const MAX_FLOOR = 99;

const DAMAGE_TYPES = {
  phys:  { label: "Physical", color: "#a8b3c8", glow: "#a8b3c8", bg: "rgba(168,179,200,0.12)" },
  fire:  { label: "Fire",     color: "#ff7b3a", glow: "#ff5500", bg: "rgba(255,123,58,0.12)"  },
  ice:   { label: "Ice",      color: "#5adafc", glow: "#00cfff", bg: "rgba(90,218,252,0.12)"  },
  earth: { label: "Earth",    color: "#7ec97e", glow: "#4aaa4a", bg: "rgba(126,201,126,0.12)" },
  wind:  { label: "Wind",     color: "#b8f07a", glow: "#88dd33", bg: "rgba(184,240,122,0.12)" },
  dark:  { label: "Dark",     color: "#c47fff", glow: "#aa44ff", bg: "rgba(196,127,255,0.12)" },
  light: { label: "Light",    color: "#ffe680", glow: "#ffcc00", bg: "rgba(255,230,128,0.12)" },
};

// Data sourced directly from the Enchanted Cave Wiki — Enemies (TEC2) table.
// Bosses (Giant Jungle Spider/25, Yeti/50, Sorcerer/80, The Summoned/100) are excluded.
// Non-story-mode enemies (Monster's Lair, Green Goo, Labyrinth) are excluded.
// "phys" = base Attack stat; other keys = elemental attack values only.
const ENEMIES = [
  { name: "Rat",               firstFloor: 1,  lastFloor: 4,  phys: 18 },
  { name: "Bat",               firstFloor: 1,  lastFloor: 6,  phys: 26 },
  { name: "Angry Shroom",      firstFloor: 2,  lastFloor: 9,  phys: 28, earth: 5 },
  { name: "Spider",            firstFloor: 4,  lastFloor: 14, phys: 35, dark: 5 },
  { name: "Goblin",            firstFloor: 6,  lastFloor: 16, phys: 48 },
  { name: "Salamander",        firstFloor: 9,  lastFloor: 19, phys: 48, fire: 15 },
  { name: "Goo",               firstFloor: 11, lastFloor: 21, phys: 60 },
  { name: "Cave Scorpion",     firstFloor: 14, lastFloor: 24, phys: 75, fire: 6, earth: 3 },
  { name: "Goblin Chief",      firstFloor: 16, lastFloor: 26, phys: 98 },
  { name: "Swamp Toad",        firstFloor: 19, lastFloor: 29, phys: 104, earth: 10 },
  { name: "Acid Flower",       firstFloor: 21, lastFloor: 31, phys: 102, fire: 7, wind: 7 },
  { name: "Jungle Snake",      firstFloor: 24, lastFloor: 34, phys: 97,  earth: 5, wind: 5 },
  { name: "Mutant Dragonfly",  firstFloor: 26, lastFloor: 36, phys: 100, fire: 10, wind: 10 },
  { name: "Ancient Tortoise",  firstFloor: 29, lastFloor: 39, phys: 110, earth: 25 },
  { name: "Temple Spirit",     firstFloor: 31, lastFloor: 41, phys: 120, dark: 20 },
  { name: "Blood Spider",      firstFloor: 34, lastFloor: 44, phys: 150, dark: 25 },
  { name: "Stone Titan",       firstFloor: 36, lastFloor: 46, phys: 142, earth: 27 },
  { name: "Undead Wolf",       firstFloor: 39, lastFloor: 49, phys: 166 },
  { name: "Icy Eye",           firstFloor: 41, lastFloor: 51, phys: 162, ice: 25 },
  { name: "Primitive Mage",    firstFloor: 44, lastFloor: 54, phys: 150, ice: 50 },
  { name: "Undead Ice Viking", firstFloor: 46, lastFloor: 56, phys: 191, ice: 20, wind: 20 },
  { name: "Mimic",             firstFloor: 49, lastFloor: 59, phys: 200, dark: 10 },
  { name: "Icy Goo",           firstFloor: 51, lastFloor: 61, phys: 190, ice: 10 },
  { name: "Possessed Knight",  firstFloor: 54, lastFloor: 64, phys: 225, dark: 8 },
  { name: "Frost Giant",       firstFloor: 56, lastFloor: 66, phys: 210, ice: 50 },
  { name: "Plasma Wizard",     firstFloor: 59, lastFloor: 69, phys: 220, fire: 10, wind: 20, light: 30 },
  { name: "Ancient Spearman",  firstFloor: 61, lastFloor: 71, phys: 260 },
  { name: "Wisp",              firstFloor: 64, lastFloor: 74, phys: 5,   ice: 20, wind: 40, light: 40 },
  { name: "Forest Spirit",     firstFloor: 66, lastFloor: 76, phys: 210, earth: 30, light: 30 },
  { name: "Troll",             firstFloor: 69, lastFloor: 79, phys: 300 },
  { name: "Ghost Gnome",       firstFloor: 71, lastFloor: 81, phys: 265, ice: 10, dark: 35, light: 30 },
  { name: "Crystal Golem",     firstFloor: 74, lastFloor: 84, phys: 280, ice: 10, wind: 15, light: 20 },
  { name: "Wyvern",            firstFloor: 76, lastFloor: 86, phys: 325, fire: 30 },
  { name: "Light Dragon",      firstFloor: 79, lastFloor: 89, phys: 320, light: 30 },
  { name: "Demon Minion",      firstFloor: 81, lastFloor: 91, phys: 370, dark: 50 },
  { name: "Golden Knight",     firstFloor: 84, lastFloor: 94, phys: 365, light: 50 },
  { name: "Lost Adventurer",   firstFloor: 86, lastFloor: 96, phys: 400, fire: 40, dark: 30 },
  { name: "Dark Wyvern",       firstFloor: 89, lastFloor: 99, phys: 355, fire: 40, dark: 50 },
  { name: "Emerald Dragon",    firstFloor: 91, lastFloor: 99, phys: 390, fire: 50, wind: 50 },
  { name: "Tortured Spirit",   firstFloor: 94, lastFloor: 99, phys: 5,   dark: 100 },
  { name: "Gold Dragon",       firstFloor: 97, lastFloor: 99, phys: 410, fire: 60, light: 60 },
];

function getEnemyDamageEntries(enemy) {
  return Object.keys(DAMAGE_TYPES)
    .filter(t => (enemy[t] || 0) > 0)
    .map(t => ({ type: t, value: enemy[t] }));
}

function DamageBadge({ type, value }) {
  const dt = DAMAGE_TYPES[type];
  return (
    <span style={{
      display: "inline-flex",
      alignItems: "center",
      gap: "5px",
      padding: "4px 10px",
      borderRadius: "4px",
      background: dt.bg,
      border: `1px solid ${dt.color}44`,
      color: dt.color,
      fontSize: "12px",
      fontFamily: "'Nunito', sans-serif",
      fontWeight: 600,
      whiteSpace: "nowrap",
    }}>
      <span style={{ fontSize: "9px", opacity: 0.7, textTransform: "uppercase", letterSpacing: "0.08em" }}>
        {dt.label}
      </span>
      <span style={{ fontSize: "14px", fontWeight: 700 }}>{value}</span>
    </span>
  );
}

export default function App() {
  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Nunito:wght@300;400;500;600;700&display=swap";
    document.head.appendChild(link);
    return () => { try { document.head.removeChild(link); } catch (e) {} };
  }, []);

  const [currentFloor, setCurrentFloor] = useState(1);
  const [view, setView] = useState("summary");

  // Preview window: currentFloor through currentFloor+9 (10 floors total)
  const { previewStart, previewEnd, bossesInRange, nonBossFloors } = useMemo(() => {
    const start = currentFloor;
    const end = Math.min(currentFloor + 9, 100);
    const bosses = [], normal = [];
    for (let f = start; f <= end; f++) {
      (BOSS_FLOORS.has(f) ? bosses : normal).push(f);
    }
    return { previewStart: start, previewEnd: end, bossesInRange: bosses, nonBossFloors: normal };
  }, [currentFloor]);

  const activeEnemies = useMemo(() => {
    if (nonBossFloors.length === 0) return [];
    const rangeStart = nonBossFloors[0];
    const rangeEnd = nonBossFloors[nonBossFloors.length - 1];
    return ENEMIES
      .filter(e => e.firstFloor <= rangeEnd && e.lastFloor >= rangeStart)
      .sort((a, b) => a.firstFloor - b.firstFloor);
  }, [nonBossFloors]);

  const maxDamage = useMemo(() => {
    const result = {};
    for (const type of Object.keys(DAMAGE_TYPES)) {
      result[type] = activeEnemies.reduce((max, e) => Math.max(max, e[type] || 0), 0);
    }
    return result;
  }, [activeEnemies]);

  const presentTypes = Object.keys(DAMAGE_TYPES).filter(t => maxDamage[t] > 0);
  const overallMax = presentTypes.reduce((m, t) => Math.max(m, maxDamage[t]), 1);

  const sliderBg = useMemo(() => {
    const pct = ((currentFloor - 1) / (MAX_FLOOR - 1)) * 100;
    return `linear-gradient(to right, #c9aa71 0%, #c9aa71 ${pct}%, #2a2e3a ${pct}%, #2a2e3a 100%)`;
  }, [currentFloor]);

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0c0e14",
      backgroundImage:
        "radial-gradient(ellipse at 20% 10%, rgba(60,30,10,0.25) 0%, transparent 50%), " +
        "radial-gradient(ellipse at 80% 90%, rgba(20,10,50,0.3) 0%, transparent 50%)",
      color: "#c8cdd8",
      fontFamily: "'Nunito', sans-serif",
      padding: "24px 16px 48px",
      boxSizing: "border-box",
    }}>

      {/* ── Header ── */}
      <div style={{ textAlign: "center", marginBottom: "28px" }}>
        <div style={{
          fontFamily: "'Cinzel', serif",
          fontSize: "clamp(18px, 4vw, 26px)",
          fontWeight: 700,
          color: "#c9aa71",
          letterSpacing: "0.12em",
          textShadow: "0 0 20px rgba(201,170,113,0.4)",
          marginBottom: "4px",
        }}>⚔ ENCHANTED CAVE 2</div>
        <div style={{
          fontFamily: "'Cinzel', serif",
          fontSize: "clamp(10px, 2.5vw, 13px)",
          color: "#7a8090",
          letterSpacing: "0.25em",
          textTransform: "uppercase",
        }}>Threat Scout</div>
        <a
          href="https://theenchantedcave.fandom.com/wiki/Enemies_(TEC2)"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: "inline-block",
            marginTop: "10px",
            fontSize: "11px",
            color: "#5a6070",
            textDecoration: "none",
            letterSpacing: "0.05em",
            borderBottom: "1px solid #3a4050",
            paddingBottom: "1px",
            transition: "color 0.2s, border-color 0.2s",
          }}
          onMouseEnter={e => { e.target.style.color = "#c9aa71"; e.target.style.borderColor = "#c9aa71"; }}
          onMouseLeave={e => { e.target.style.color = "#5a6070"; e.target.style.borderColor = "#3a4050"; }}
        >
          Enchanted Cave Wiki — Enemies (TEC2) ↗
        </a>
      </div>

      {/* ── Floor Control ── */}
      <div style={{
        maxWidth: "680px",
        margin: "0 auto 24px",
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(201,170,113,0.2)",
        borderRadius: "10px",
        padding: "20px 24px",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "14px" }}>
          <span style={{
            fontFamily: "'Cinzel', serif",
            fontSize: "12px",
            color: "#7a8090",
            letterSpacing: "0.15em",
            textTransform: "uppercase",
          }}>Current Floor</span>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <input
              type="number"
              min={1}
              max={MAX_FLOOR}
              value={currentFloor}
              onChange={e => {
                const v = Math.max(1, Math.min(MAX_FLOOR, parseInt(e.target.value) || 1));
                setCurrentFloor(v);
              }}
              style={{
                width: "60px",
                textAlign: "center",
                background: "rgba(201,170,113,0.1)",
                border: "1px solid rgba(201,170,113,0.4)",
                borderRadius: "6px",
                color: "#c9aa71",
                fontFamily: "'Cinzel', serif",
                fontSize: "18px",
                fontWeight: 700,
                padding: "4px 6px",
                outline: "none",
              }}
            />
            <span style={{ color: "#555", fontSize: "12px" }}>/ {MAX_FLOOR}</span>
          </div>
        </div>

        <input
          type="range" min={1} max={MAX_FLOOR} value={currentFloor}
          onChange={e => setCurrentFloor(Number(e.target.value))}
          style={{
            width: "100%",
            appearance: "none",
            height: "5px",
            borderRadius: "3px",
            background: sliderBg,
            outline: "none",
            cursor: "pointer",
            accentColor: "#c9aa71",
          }}
        />

        {/* Boss floor markers */}
        <div style={{ position: "relative", height: "22px", marginTop: "6px" }}>
          {[25, 50, 80, 100].map(bf => {
            const pct = ((bf - 1) / (MAX_FLOOR - 1)) * 100;
            const inRange = bossesInRange.includes(bf);
            return (
              <span
                key={bf}
                title={`Boss floor ${bf} — click to go to fl.${bf - 1}`}
                onClick={() => setCurrentFloor(Math.max(1, bf - 1))}
                style={{
                  position: "absolute",
                  left: `${pct}%`,
                  transform: "translateX(-50%)",
                  fontSize: "10px",
                  color: inRange ? "#ff6666" : "#553333",
                  cursor: "pointer",
                  userSelect: "none",
                  whiteSpace: "nowrap",
                  fontWeight: inRange ? 700 : 400,
                  transition: "color 0.2s",
                }}
              >☠{bf}</span>
            );
          })}
        </div>

        {/* Preview label */}
        <div style={{ marginTop: "12px", display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
          <span style={{ color: "#7a8090", fontSize: "12px" }}>Viewing:</span>
          <span style={{
            background: "rgba(201,170,113,0.1)",
            border: "1px solid rgba(201,170,113,0.3)",
            borderRadius: "5px",
            padding: "3px 10px",
            fontFamily: "'Cinzel', serif",
            fontSize: "13px",
            color: "#c9aa71",
          }}>Floors {previewStart}–{previewEnd}</span>
          {bossesInRange.map(bf => (
            <span key={bf} style={{
              background: "rgba(255,60,60,0.1)",
              border: "1px solid rgba(255,60,60,0.3)",
              borderRadius: "5px",
              padding: "3px 10px",
              fontSize: "12px",
              color: "#ff6666",
            }}>☠ Floor {bf} — BOSS</span>
          ))}
          <span style={{ color: "#444", fontSize: "11px" }}>
            {activeEnemies.length} enemy type{activeEnemies.length !== 1 ? "s" : ""}
          </span>
        </div>
      </div>

      {/* ── View Toggle ── */}
      <div style={{ maxWidth: "680px", margin: "0 auto 20px", display: "flex", gap: "8px" }}>
        {[
          { id: "summary",   label: "⚡ Danger Summary" },
          { id: "breakdown", label: "📋 Enemy Breakdown" },
        ].map(({ id, label }) => (
          <button key={id} onClick={() => setView(id)} style={{
            flex: 1,
            padding: "10px",
            border: view === id ? "1px solid rgba(201,170,113,0.6)" : "1px solid rgba(255,255,255,0.1)",
            borderRadius: "7px",
            background: view === id ? "rgba(201,170,113,0.12)" : "rgba(255,255,255,0.03)",
            color: view === id ? "#c9aa71" : "#6a7080",
            fontFamily: "'Cinzel', serif",
            fontSize: "12px",
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            cursor: "pointer",
            transition: "all 0.2s",
          }}>{label}</button>
        ))}
      </div>

      {/* ── Main Content ── */}
      <div style={{ maxWidth: "680px", margin: "0 auto" }}>

        {activeEnemies.length === 0 ? (
          <div style={{
            textAlign: "center", padding: "48px 24px",
            color: "#4a5060", fontFamily: "'Cinzel', serif",
            fontSize: "14px", letterSpacing: "0.1em",
          }}>
            {bossesInRange.length > 0 ? "⚔️  Boss floor — no regular enemies." : "No enemy data for this range."}
          </div>

        ) : view === "summary" ? (
          /* ── SUMMARY ── */
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <p style={{ fontSize: "12px", color: "#555", textAlign: "center", marginBottom: "4px" }}>
              Maximum incoming damage per type — match or exceed these values with your defenses.
            </p>
            {presentTypes.map(type => {
              const dt = DAMAGE_TYPES[type];
              const val = maxDamage[type];
              const barPct = (val / overallMax) * 100;
              const culprit = activeEnemies.find(e => (e[type] || 0) === val);
              return (
                <div key={type} style={{
                  background: "rgba(255,255,255,0.03)",
                  border: `1px solid ${dt.color}28`,
                  borderRadius: "8px",
                  padding: "14px 18px",
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                    <span style={{
                      color: dt.color,
                      fontFamily: "'Cinzel', serif",
                      fontSize: "13px",
                      letterSpacing: "0.1em",
                      textShadow: `0 0 8px ${dt.glow}55`,
                    }}>{dt.label}</span>
                    <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                      {culprit && (
                        <span style={{ fontSize: "11px", color: "#555" }}>worst: {culprit.name}</span>
                      )}
                      <span style={{
                        fontFamily: "'Cinzel', serif",
                        fontSize: "22px",
                        fontWeight: 700,
                        color: dt.color,
                        textShadow: `0 0 12px ${dt.glow}66`,
                        minWidth: "48px",
                        textAlign: "right",
                      }}>{val}</span>
                    </div>
                  </div>
                  <div style={{ height: "5px", background: "rgba(255,255,255,0.06)", borderRadius: "3px", overflow: "hidden" }}>
                    <div style={{
                      height: "100%",
                      width: `${barPct}%`,
                      background: `linear-gradient(90deg, ${dt.color}88, ${dt.color})`,
                      borderRadius: "3px",
                      boxShadow: `0 0 6px ${dt.glow}88`,
                      transition: "width 0.4s ease",
                    }} />
                  </div>
                </div>
              );
            })}
          </div>

        ) : (
          /* ── BREAKDOWN ── */
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <p style={{ fontSize: "12px", color: "#555", textAlign: "center", marginBottom: "4px" }}>
              All enemy types active in floors {previewStart}–{previewEnd}, sorted by first appearance.
            </p>
            {activeEnemies.map(enemy => {
              const damages = getEnemyDamageEntries(enemy);
              const isNew = enemy.firstFloor >= previewStart && enemy.firstFloor <= previewEnd;
              return (
                <div key={enemy.name} style={{
                  background: "rgba(255,255,255,0.03)",
                  border: isNew
                    ? "1px solid rgba(201,170,113,0.4)"
                    : "1px solid rgba(255,255,255,0.08)",
                  borderRadius: "8px",
                  padding: "14px 18px",
                  position: "relative",
                }}>
                  {isNew && (
                    <span style={{
                      position: "absolute", top: "10px", right: "14px",
                      fontSize: "9px", color: "#c9aa71",
                      fontFamily: "'Cinzel', serif", letterSpacing: "0.1em", opacity: 0.85,
                    }}>NEW FL.{enemy.firstFloor}</span>
                  )}
                  <div style={{ marginBottom: "10px" }}>
                    <div style={{
                      fontFamily: "'Cinzel', serif",
                      fontSize: "15px", fontWeight: 600, color: "#d0c8b8", marginBottom: "2px",
                    }}>{enemy.name}</div>
                    <div style={{ fontSize: "11px", color: "#4a5060" }}>
                      {isNew ? `fl.${enemy.firstFloor}` : `since fl.${enemy.firstFloor}`}
                      {" — until fl."}{enemy.lastFloor}
                    </div>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                    {damages.map(({ type, value }) => (
                      <DamageBadge key={type} type={type} value={value} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div style={{ textAlign: "center", marginTop: "36px", fontSize: "11px", color: "#2a2e3a", lineHeight: 1.7 }}>
        Data from the Enchanted Cave Wiki · Boss floors (25, 50, 80, 100) excluded
      </div>
    </div>
  );
}
