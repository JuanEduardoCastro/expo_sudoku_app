import AppText from "@/components/shared/AppText";
import { scale, verticalScale } from "@/constants/dimensions";
import { useColorMode } from "@/context/ColorModeContext";
import { Stack, useRouter } from "expo-router";
import React, { useState } from "react";
import { Dimensions, Pressable, SafeAreaView, ScrollView, StyleSheet, View } from "react-native";

// ─── FIXED DESIGN TOKENS ──────────────────────────────────────────────────────

const PALETTE = {
  accent: "#5B6AF0",
  accentSoft: "#818CF8",
  accentLight: "#EEEFFE",

  light: {
    bg: "#F7F8FF",
    surface: "#FFFFFF",
    surface2: "#F0F1FD",
    text: "#1A1A38",
    textMuted: "#9294B0",
    border: "#E3E5F7",
    cell: "#FFFFFF",
    cellGiven: "#F2F3FC",
  },
  dark: {
    bg: "#0D0D1B",
    surface: "#17172B",
    surface2: "#20203A",
    text: "#EEEFFE",
    // textMuted: "#6C6E92",
    textMuted: "#858696",
    border: "#28284A",
    cell: "#17172B",
    cellGiven: "#20203A",
  },
};

type PaletteKey = "current" | "softer";

const BASE_PALETTES: Record<PaletteKey, { light: C; dark: C }> = {
  current: { light: PALETTE.light, dark: PALETTE.dark },
  softer: {
    light: {
      bg: "#ECEEFA",
      surface: "#FFFFFF",
      surface2: "#E4E6F7",
      text: "#1A1A38",
      textMuted: "#66688A",
      border: "#D3D6EE",
      cell: "#FFFFFF",
      cellGiven: "#E4E6F7",
    },
    dark: {
      bg: "#14142A",
      surface: "#1E1E36",
      surface2: "#2A2A48",
      text: "#EEEFFE",
      textMuted: "#9A9BB0",
      border: "#36365C",
      cell: "#1E1E36",
      cellGiven: "#2A2A48",
    },
  },
};

// Native CSS gradients (RN 0.88 `backgroundImage`), top → bottom
const GRADIENTS = {
  light: "linear-gradient(180deg, #F4F5FF, #E6E8F8)",
  dark: "linear-gradient(180deg, #1A1A36, #0F0F20)",
};

type C = typeof PALETTE.light;

// ─── LEVEL COLOR SCHEMES ──────────────────────────────────────────────────────
//
//  Each scheme uses one color family with 4 tones.
//  Tone 1 (lightest) = Easy, Tone 4 (darkest) = Expert.
//
// ──────────────────────────────────────────────────────────────────────────────

type LevelScheme = {
  name: string;
  label: string; // short label for the pill
  easy: string;
  medium: string;
  hard: string;
  expert: string;
};

const SCHEMES: Record<string, LevelScheme> = {
  violet: {
    name: "Violet",
    label: "Violet",
    easy: "#C4B5FD",
    medium: "#8B5CF6",
    hard: "#6D28D9",
    expert: "#4C1D95",
  },
  sky: {
    name: "Sky Blue",
    label: "Sky",
    easy: "#BAE6FD",
    medium: "#38BDF8",
    hard: "#0284C7",
    expert: "#0C4A6E",
  },
  teal: {
    name: "Teal",
    label: "Teal",
    easy: "#99F6E4",
    medium: "#2DD4BF",
    hard: "#0D9488",
    expert: "#134E4A",
  },
  rose: {
    name: "Rose",
    label: "Rose",
    easy: "#FECDD3",
    medium: "#FB7185",
    hard: "#E11D48",
    expert: "#881337",
  },
  amber: {
    name: "Amber",
    label: "Amber",
    easy: "#FEF08A",
    medium: "#FACC15",
    hard: "#CA8A04",
    expert: "#713F12",
  },
  emerald: {
    name: "Emerald",
    label: "Emerald",
    easy: "#A7F3D0",
    medium: "#34D399",
    hard: "#059669",
    expert: "#064E3B",
  },
  coral: {
    name: "Coral",
    label: "Coral",
    easy: "#FED7AA",
    medium: "#FB923C",
    hard: "#EA580C",
    expert: "#7C2D12",
  },
};

const SCHEME_KEYS = Object.keys(SCHEMES);

// ─── STATIC DATA ──────────────────────────────────────────────────────────────

const LEVEL_META = [
  { id: 1, key: "easy", name: "Easy", sub: "A gentle start" },
  { id: 2, key: "medium", name: "Medium", sub: "Getting interesting" },
  { id: 3, key: "hard", name: "Hard", sub: "True focus required" },
  { id: 4, key: "expert", name: "Expert", sub: "For the dedicated" },
] as const;

const getLevels = (s: LevelScheme) => [
  { ...LEVEL_META[0], color: s.easy },
  { ...LEVEL_META[1], color: s.medium },
  { ...LEVEL_META[2], color: s.hard },
  { ...LEVEL_META[3], color: s.expert },
];

const SAMPLE_BOARD = [
  [5, 3, 0, 0, 7, 0, 0, 0, 0],
  [6, 0, 0, 1, 9, 5, 0, 0, 0],
  [0, 9, 8, 0, 0, 0, 0, 6, 0],
  [8, 0, 0, 0, 6, 0, 0, 0, 3],
  [4, 0, 0, 8, 0, 3, 0, 0, 1],
  [7, 0, 0, 0, 2, 0, 0, 0, 6],
  [0, 6, 0, 0, 0, 0, 2, 8, 0],
  [0, 0, 0, 4, 1, 9, 0, 0, 5],
  [0, 0, 0, 0, 8, 0, 0, 7, 9],
];

const SELECTED_CELL = "4,4";
const PLAYER_FILLED = new Set(["0,2", "0,3", "1,1", "2,0", "3,1"]);
const HIGHLIGHTED = new Set<string>();
for (let i = 0; i < 9; i++) HIGHLIGHTED.add(`4,${i}`);
for (let i = 0; i < 9; i++) HIGHLIGHTED.add(`${i},4`);
for (let r = 3; r < 6; r++) for (let c = 3; c < 6; c++) HIGHLIGHTED.add(`${r},${c}`);

// ─── DIMENSIONS ───────────────────────────────────────────────────────────────

const { width: SW } = Dimensions.get("window");
const H_PAD = 24;
const BOARD_WIDTH = SW - H_PAD * 2;
const CELL_SIZE = Math.floor(BOARD_WIDTH / 9);
const PAD_GAP = 6;
const PAD_SIZE = Math.floor((BOARD_WIDTH - PAD_GAP * 8) / 9);

// ─── TABS ─────────────────────────────────────────────────────────────────────

type Tab = "home" | "game" | "stats" | "tokens" | "modals" | "icons";
const TABS: { key: Tab; label: string }[] = [
  { key: "home", label: "Home" },
  { key: "game", label: "Game" },
  { key: "stats", label: "Stats" },
  { key: "tokens", label: "Tokens" },
  { key: "modals", label: "Modals" },
  { key: "icons", label: "Icons" },
];

// ─── ROOT ─────────────────────────────────────────────────────────────────────

const DesignPreview = () => {
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";
  const [paletteKey, setPaletteKey] = useState<PaletteKey>("current");
  const [gradient, setGradient] = useState(false);
  const base = BASE_PALETTES[paletteKey][isDark ? "dark" : "light"];
  // const c: C = isDark ? PALETTE.dark : PALETTE.light;
  const c: C = gradient ? { ...base, bg: "transparent" } : base;
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("home");
  const [schemeKey, setSchemeKey] = useState("violet");
  const scheme = SCHEMES[schemeKey];
  const levels = getLevels(scheme);

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView style={{ flex: 1, backgroundColor: base.bg }}>
        {/* ── Top bar ── */}
        <View style={[s.topBar, { borderBottomColor: c.border }]}>
          <Pressable onPress={() => router.back()} style={s.backBtn} hitSlop={12}>
            <AppText style={{ color: PALETTE.accent, fontSize: 26, lineHeight: 30 }}>‹</AppText>
          </Pressable>
          <AppText style={[s.topBarTitle, { color: c.text }]}>Design Preview</AppText>
          <View style={{ width: 40 }} />
        </View>

        {/* ── Color scheme picker ── */}
        <View style={[s.pickerWrap, { backgroundColor: c.surface, borderBottomColor: c.border }]}>
          <AppText style={[s.pickerLabel, { color: c.textMuted }]}>LEVEL COLORS</AppText>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={s.pickerRow}
          >
            {SCHEME_KEYS.map((key) => {
              const sch = SCHEMES[key];
              const isActive = key === schemeKey;
              return (
                <Pressable
                  key={key}
                  onPress={() => setSchemeKey(key)}
                  style={[
                    s.schemePill,
                    {
                      backgroundColor: isActive ? PALETTE.accentLight : c.surface2,
                      borderColor: isActive ? PALETTE.accent : c.border,
                    },
                  ]}
                >
                  {/* 4 tone dots */}
                  <View style={s.schemeDots}>
                    {[sch.easy, sch.medium, sch.hard, sch.expert].map((hex, i) => (
                      <View key={i} style={[s.schemeDot, { backgroundColor: hex }]} />
                    ))}
                  </View>
                  <AppText
                    style={[s.schemeName, { color: isActive ? PALETTE.accent : c.textMuted }]}
                  >
                    {sch.label}
                  </AppText>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* ── Tab bar ── */}
        <View style={[s.tabBar, { backgroundColor: c.surface, borderBottomColor: c.border }]}>
          {TABS.map(({ key, label }) => (
            <Pressable
              key={key}
              style={[
                s.tabBtn,
                tab === key && { borderBottomWidth: 2, borderBottomColor: PALETTE.accent },
              ]}
              onPress={() => setTab(key)}
            >
              <AppText style={[s.tabLabel, { color: tab === key ? PALETTE.accent : c.textMuted }]}>
                {label}
              </AppText>
            </Pressable>
          ))}
        </View>

        {/* ── Base palette + gradient toggles ── */}
        <View style={[s.pickerWrap, { backgroundColor: c.surface, borderBottomColor: c.border }]}>
          <AppText style={[s.pickerLabel, { color: c.textMuted }]}>BASE PALETTE</AppText>
          <View style={s.pickerRow}>
            {(["current", "softer"] as PaletteKey[]).map((key) => (
              <Pressable
                key={key}
                onPress={() => setPaletteKey(key)}
                style={[
                  s.schemePill,
                  {
                    backgroundColor: paletteKey === key ? PALETTE.accentLight : c.surface2,
                    borderColor: paletteKey === key ? PALETTE.accent : c.border,
                  },
                ]}
              >
                <AppText
                  style={[
                    s.schemeName,
                    { color: paletteKey === key ? PALETTE.accent : c.textMuted },
                  ]}
                >
                  {key === "current" ? "Current" : "Softer"}
                </AppText>
              </Pressable>
            ))}
            <Pressable
              onPress={() => setGradient((g) => !g)}
              style={[
                s.schemePill,
                {
                  backgroundColor: gradient ? PALETTE.accentLight : c.surface2,
                  borderColor: gradient ? PALETTE.accent : c.border,
                },
              ]}
            >
              <AppText style={[s.schemeName, { color: gradient ? PALETTE.accent : c.textMuted }]}>
                Gradient {gradient ? "on" : "off"}
              </AppText>
            </Pressable>
          </View>
        </View>

        {/* ── Content ── */}
        <ScrollView
          style={[
            { flex: 1, backgroundColor: c.bg },
            gradient && { backgroundColor: GRADIENTS[isDark ? "dark" : "light"] },
          ]}
          contentContainerStyle={{ paddingBottom: 60 }}
          showsVerticalScrollIndicator={false}
        >
          {tab === "home" && <HomeScreen c={c} isDark={isDark} scheme={scheme} levels={levels} />}
          {tab === "game" && <GameScreen c={c} isDark={isDark} scheme={scheme} levels={levels} />}
          {tab === "stats" && <StatsScreen c={c} isDark={isDark} scheme={scheme} levels={levels} />}
          {tab === "tokens" && <TokensScreen c={c} isDark={isDark} scheme={scheme} />}
          {tab === "modals" && (
            <ModalsScreen c={c} isDark={isDark} scheme={scheme} levels={levels} />
          )}
          {tab === "icons" && <IconsScreen c={c} isDark={isDark} />}
        </ScrollView>
      </SafeAreaView>
    </>
  );
};

// ─── SHARED PROPS ─────────────────────────────────────────────────────────────

type Level = { id: number; name: string; sub: string; color: string };
type ScreenProps = {
  c: C;
  isDark: boolean;
  scheme: LevelScheme;
  levels: Level[];
};

// ─── HOME SCREEN ──────────────────────────────────────────────────────────────

const HomeScreen = ({ c, isDark, levels }: ScreenProps) => (
  <View style={[s.screen, { backgroundColor: c.bg }]}>
    <View style={s.homeHero}>
      <AppText style={[s.appName, { color: PALETTE.accent }]}>SUDOKU</AppText>
      <AppText style={[s.appTagline, { color: c.textMuted }]}>Focus. Logic. Clarity.</AppText>
    </View>

    <View style={{ height: verticalScale(36) }} />
    <AppText style={[s.sectionLabel, { color: c.textMuted }]}>SELECT DIFFICULTY</AppText>
    <View style={{ height: verticalScale(12) }} />

    {levels.map((level) => (
      <View
        key={level.id}
        style={[
          s.levelCard,
          {
            backgroundColor: c.surface,
            borderColor: c.border,
            shadowColor: isDark ? "#000" : level.color,
          },
        ]}
      >
        <View style={[s.levelDot, { backgroundColor: level.color }]} />
        <View style={{ flex: 1, gap: 3 }}>
          <AppText style={[s.levelCardName, { color: c.text }]}>{level.name}</AppText>
          <AppText style={[s.levelCardSub, { color: c.textMuted }]}>{level.sub}</AppText>
        </View>
        <View style={[s.levelArrow, { backgroundColor: level.color + "22" }]}>
          <AppText style={{ color: level.color, fontSize: 18, fontWeight: "700", lineHeight: 22 }}>
            ›
          </AppText>
        </View>
      </View>
    ))}

    <View style={{ height: verticalScale(28) }} />

    <View style={s.homeNav}>
      {["Stats", "Settings", "How to play"].map((label) => (
        <View
          key={label}
          style={[s.homeNavBtn, { backgroundColor: c.surface, borderColor: c.border }]}
        >
          <AppText style={[s.homeNavLabel, { color: c.text }]}>{label}</AppText>
        </View>
      ))}
    </View>
  </View>
);

// ─── GAME SCREEN ──────────────────────────────────────────────────────────────

const GameScreen = ({ c, isDark, scheme }: ScreenProps) => {
  const strongBorder = isDark ? "#44446A" : "#9298D8";
  const easyColor = scheme.easy;

  return (
    <View style={[s.screen, { backgroundColor: c.bg }]}>
      {/* Top bar */}
      <View style={[s.gameBar, { backgroundColor: c.surface, borderColor: c.border }]}>
        <AppText style={{ color: PALETTE.accent, fontSize: 24, width: 32 }}>‹</AppText>
        <View style={[s.levelPill, { backgroundColor: easyColor + "28" }]}>
          <View style={[s.levelPillDot, { backgroundColor: easyColor }]} />
          <AppText style={[s.levelPillText, { color: easyColor }]}>Easy</AppText>
        </View>
        <AppText style={[s.timerLabel, { color: c.textMuted }]}>05:32</AppText>
      </View>

      <View style={{ height: verticalScale(14) }} />

      {/* Score row */}
      <View style={[s.scoreCard, { backgroundColor: c.surface, borderColor: c.border }]}>
        <View style={s.scoreBlock}>
          <AppText style={[s.scoreCaption, { color: c.textMuted }]}>SCORE</AppText>
          <AppText style={[s.scoreNum, { color: c.text }]}>1,240</AppText>
        </View>
        <View style={[s.factorPill, { backgroundColor: PALETTE.accentLight }]}>
          <AppText style={[s.factorX, { color: PALETTE.accent }]}>×</AppText>
          <AppText style={[s.factorNum, { color: PALETTE.accent }]}>18</AppText>
        </View>
        <View style={s.scoreBlock}>
          <AppText style={[s.scoreCaption, { color: c.textMuted }]}>ERRORS</AppText>
          <View style={s.dotRow}>
            {[0, 1, 2].map((i) => (
              <View
                key={i}
                style={[s.errorDot, { backgroundColor: i < 2 ? scheme.hard : c.border }]}
              />
            ))}
          </View>
        </View>
      </View>

      <View style={{ height: verticalScale(14) }} />

      {/* Board */}
      <View
        style={[
          s.boardWrap,
          {
            backgroundColor: c.surface,
            borderColor: c.border,
            shadowColor: isDark ? "#000" : "#7080C0",
          },
        ]}
      >
        {SAMPLE_BOARD.map((row, rIdx) => (
          <View key={rIdx} style={{ flexDirection: "row" }}>
            {row.map((val, cIdx) => {
              const key = `${rIdx},${cIdx}`;
              const isSelected = key === SELECTED_CELL;
              const isPlayer = PLAYER_FILLED.has(key);
              const isHigh = HIGHLIGHTED.has(key) && !isSelected;
              const isGiven = val !== 0 && !isPlayer;

              let bg = c.cell;
              if (isSelected) bg = PALETTE.accent;
              else if (isHigh) bg = isDark ? PALETTE.accent + "28" : PALETTE.accentLight;
              else if (isGiven) bg = c.cellGiven;

              const numColor = isSelected ? "#FFF" : isPlayer ? PALETTE.accent : c.text;

              return (
                <View
                  key={cIdx}
                  style={[
                    s.cell,
                    {
                      width: CELL_SIZE,
                      height: CELL_SIZE,
                      backgroundColor: bg,
                      borderRightWidth: cIdx === 2 || cIdx === 5 ? 2 : 0.5,
                      borderBottomWidth: rIdx === 2 || rIdx === 5 ? 2 : 0.5,
                      borderRightColor: cIdx === 2 || cIdx === 5 ? strongBorder : c.border,
                      borderBottomColor: rIdx === 2 || rIdx === 5 ? strongBorder : c.border,
                    },
                  ]}
                >
                  <AppText
                    style={{
                      fontSize: CELL_SIZE * 0.44,
                      fontWeight: isGiven ? "700" : "400",
                      color: numColor,
                      opacity: isGiven && !isSelected ? 0.85 : 1,
                    }}
                  >
                    {isSelected ? "3" : isPlayer ? "4" : val !== 0 ? val : ""}
                  </AppText>
                </View>
              );
            })}
          </View>
        ))}
      </View>

      <View style={{ height: verticalScale(14) }} />

      {/* Clue row */}
      <View style={s.clueRow}>
        <AppText style={[s.clueCaption, { color: c.textMuted }]}>CLUES</AppText>
        <View style={s.dotRow}>
          {[0, 1, 2].map((i) => (
            <View
              key={i}
              style={[s.clueDot, { backgroundColor: i < 2 ? scheme.medium : c.border }]}
            />
          ))}
        </View>
      </View>

      <View style={{ height: verticalScale(14) }} />

      {/* Number pad */}
      <View style={[s.numPad, { gap: PAD_GAP }]}>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => {
          const active = n === 4;
          return (
            <View
              key={n}
              style={[
                s.padBtn,
                {
                  width: PAD_SIZE,
                  height: PAD_SIZE * 1.05,
                  backgroundColor: active ? PALETTE.accent : c.surface,
                  borderColor: active ? PALETTE.accent : c.border,
                  shadowColor: isDark ? "#000" : "#8090C0",
                },
              ]}
            >
              <AppText style={[s.padBtnNum, { color: active ? "#FFF" : c.text }]}>{n}</AppText>
            </View>
          );
        })}
      </View>
    </View>
  );
};

// ─── STATS SCREEN ─────────────────────────────────────────────────────────────

const StatsScreen = ({ c, isDark, levels }: ScreenProps) => {
  const [expanded, setExpanded] = useState(false);

  const GLOBAL = [
    { label: "Total Games", value: "48" },
    { label: "Best Score", value: "3,840" },
    { label: "Perfect", value: "12" },
    { label: "Time Played", value: "14h 22m" },
  ];

  const LEVEL_STATS = [
    { ...levels[0], best: "03:14", games: 18, streak: 5, maxPoints: 3840, perfect: 6 },
    { ...levels[1], best: "05:48", games: 14, streak: 3 },
    { ...levels[2], best: "09:22", games: 9, streak: 1 },
    { ...levels[3], best: "—", games: 7, streak: 0 },
  ];

  const easy = LEVEL_STATS[0];

  return (
    <View style={[s.screen, { backgroundColor: c.bg }]}>
      <AppText style={[s.pageTitle, { color: c.text }]}>Statistics</AppText>

      <View style={{ height: verticalScale(22) }} />
      <AppText style={[s.sectionLabel, { color: c.textMuted }]}>GLOBAL</AppText>
      <View style={{ height: verticalScale(12) }} />

      <View style={s.statGrid}>
        {GLOBAL.map((stat) => (
          <View
            key={stat.label}
            style={[
              s.statCard,
              {
                backgroundColor: c.surface,
                borderColor: c.border,
                shadowColor: isDark ? "#000" : "#A0A8D8",
              },
            ]}
          >
            <AppText style={[s.statCardValue, { color: c.text }]}>{stat.value}</AppText>
            <AppText style={[s.statCardLabel, { color: c.textMuted }]}>{stat.label}</AppText>
          </View>
        ))}
      </View>

      <View style={{ height: verticalScale(28) }} />
      <AppText style={[s.sectionLabel, { color: c.textMuted }]}>BY LEVEL</AppText>
      <View style={{ height: verticalScale(12) }} />

      {/* ── Easy card — expandable ── */}
      <Pressable
        onPress={() => setExpanded((v) => !v)}
        style={[
          s.levelStatRow,
          {
            backgroundColor: c.surface,
            borderColor: expanded ? easy.color : c.border,
            shadowColor: isDark ? "#000" : "#A0A8D8",
            flexDirection: "column",
            overflow: "hidden",
          },
        ]}
      >
        {/* Card header — always visible */}
        <View style={{ flexDirection: "row", alignItems: "center", width: "100%" }}>
          <View style={[s.levelStatBar, { backgroundColor: easy.color, alignSelf: "stretch" }]} />
          <View style={{ flex: 1, paddingLeft: 14, paddingVertical: 14, gap: 4 }}>
            <AppText style={[s.levelStatName, { color: c.text }]}>{easy.name}</AppText>
            <View style={{ flexDirection: "row", gap: 4 }}>
              <AppText style={[s.levelStatMeta, { color: c.textMuted }]}>Best {easy.best}</AppText>
              <AppText style={[s.levelStatMeta, { color: c.border }]}>·</AppText>
              <AppText style={[s.levelStatMeta, { color: c.textMuted }]}>
                {easy.games} games
              </AppText>
            </View>
          </View>
          <View style={[s.streakBadge, { backgroundColor: easy.color + "22" }]}>
            <AppText style={{ fontSize: 13, fontWeight: "700", color: easy.color }}>
              🔥 {easy.streak}
            </AppText>
          </View>
          {/* Chevron */}
          <View style={{ paddingRight: 14, paddingLeft: 4 }}>
            <AppText
              style={{
                fontSize: 16,
                color: c.textMuted,
                transform: [{ rotate: expanded ? "180deg" : "0deg" }],
              }}
            >
              ⌄
            </AppText>
          </View>
        </View>

        {/* Expanded panel */}
        {expanded && (
          <>
            {/* Divider */}
            <View
              style={{
                height: StyleSheet.hairlineWidth,
                backgroundColor: easy.color + "44",
                marginHorizontal: 14,
              }}
            />

            <View style={s.expandBody}>
              {/* Stat tiles */}
              <View style={s.expandGrid}>
                <View
                  style={[s.expandTile, { backgroundColor: c.surface2, borderColor: c.border }]}
                >
                  <AppText style={[s.expandTileValue, { color: c.text }]}>{easy.best}</AppText>
                  <AppText style={[s.expandTileLabel, { color: c.textMuted }]}>Best Time</AppText>
                </View>
                <View
                  style={[s.expandTile, { backgroundColor: c.surface2, borderColor: c.border }]}
                >
                  <AppText style={[s.expandTileValue, { color: c.text }]}>3,840</AppText>
                  <AppText style={[s.expandTileLabel, { color: c.textMuted }]}>Max Points</AppText>
                </View>
                <View
                  style={[s.expandTile, { backgroundColor: c.surface2, borderColor: c.border }]}
                >
                  <AppText style={[s.expandTileValue, { color: c.text }]}>{easy.games}</AppText>
                  <AppText style={[s.expandTileLabel, { color: c.textMuted }]}>Games</AppText>
                </View>
                <View
                  style={[s.expandTile, { backgroundColor: c.surface2, borderColor: c.border }]}
                >
                  <AppText style={[s.expandTileValue, { color: easy.color }]}>6</AppText>
                  <AppText style={[s.expandTileLabel, { color: c.textMuted }]}>Perfect</AppText>
                </View>
              </View>

              {/* Streak bar */}
              <View style={s.expandStreakRow}>
                <AppText style={[s.expandStreakLabel, { color: c.textMuted }]}>
                  Current streak
                </AppText>
                <View style={s.expandStreakDots}>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <View
                      key={i}
                      style={[
                        s.expandStreakDot,
                        { backgroundColor: i <= easy.streak ? easy.color : c.border },
                      ]}
                    />
                  ))}
                </View>
                <AppText style={{ fontSize: 13, fontWeight: "700", color: easy.color }}>
                  🔥 {easy.streak}
                </AppText>
              </View>
            </View>
          </>
        )}
      </Pressable>

      {/* ── Other levels — static ── */}
      {LEVEL_STATS.slice(1).map((lvl) => (
        <View
          key={lvl.id}
          style={[
            s.levelStatRow,
            {
              backgroundColor: c.surface,
              borderColor: c.border,
              shadowColor: isDark ? "#000" : "#A0A8D8",
            },
          ]}
        >
          <View style={[s.levelStatBar, { backgroundColor: lvl.color }]} />
          <View style={{ flex: 1, paddingLeft: 14, paddingVertical: 12, gap: 4 }}>
            <AppText style={[s.levelStatName, { color: c.text }]}>{lvl.name}</AppText>
            <View style={{ flexDirection: "row", gap: 4 }}>
              <AppText style={[s.levelStatMeta, { color: c.textMuted }]}>Best {lvl.best}</AppText>
              <AppText style={[s.levelStatMeta, { color: c.border }]}>·</AppText>
              <AppText style={[s.levelStatMeta, { color: c.textMuted }]}>{lvl.games} games</AppText>
            </View>
          </View>
          {lvl.streak > 0 && (
            <View style={[s.streakBadge, { backgroundColor: lvl.color + "22" }]}>
              <AppText style={{ fontSize: 13, fontWeight: "700", color: lvl.color }}>
                🔥 {lvl.streak}
              </AppText>
            </View>
          )}
        </View>
      ))}
    </View>
  );
};

// ─── TOKENS SCREEN ────────────────────────────────────────────────────────────

const TokensScreen = ({ c, isDark, scheme }: { c: C; isDark: boolean; scheme: LevelScheme }) => {
  const swatches = [
    { name: "Accent", hex: PALETTE.accent },
    { name: "Accent Soft", hex: PALETTE.accentSoft },
    { name: "Accent Light", hex: PALETTE.accentLight },
    { name: `${scheme.label} · Easy`, hex: scheme.easy },
    { name: `${scheme.label} · Med`, hex: scheme.medium },
    { name: `${scheme.label} · Hard`, hex: scheme.hard },
    { name: `${scheme.label} · Expert`, hex: scheme.expert },
    { name: "Background", hex: c.bg },
    { name: "Surface", hex: c.surface },
    { name: "Text", hex: c.text },
    { name: "Muted", hex: c.textMuted },
    { name: "Border", hex: c.border },
  ];

  return (
    <View style={[s.screen, { backgroundColor: c.bg }]}>
      <AppText style={[s.pageTitle, { color: c.text }]}>Design Tokens</AppText>
      <AppText style={[s.tokenSubtitle, { color: c.textMuted }]}>
        Indigo accent · {scheme.name} level scale · Neutral surfaces
      </AppText>

      <View style={{ height: verticalScale(24) }} />
      <AppText style={[s.sectionLabel, { color: c.textMuted }]}>PALETTE</AppText>
      <View style={{ height: verticalScale(14) }} />

      <View style={s.swatchGrid}>
        {swatches.map((sw) => (
          <View key={sw.name} style={s.swatchItem}>
            <View style={[s.swatch, { backgroundColor: sw.hex, borderColor: c.border }]} />
            <AppText style={[s.swatchName, { color: c.text }]}>{sw.name}</AppText>
            <AppText style={[s.swatchHex, { color: c.textMuted }]}>{sw.hex.toUpperCase()}</AppText>
          </View>
        ))}
      </View>

      <View style={{ height: verticalScale(28) }} />
      <AppText style={[s.sectionLabel, { color: c.textMuted }]}>TYPOGRAPHY</AppText>
      <View style={{ height: verticalScale(14) }} />

      <View style={[s.typeSample, { backgroundColor: c.surface, borderColor: c.border }]}>
        <AppText
          style={{ color: PALETTE.accent, fontSize: 36, fontWeight: "800", letterSpacing: 8 }}
        >
          SUDOKU
        </AppText>
        <AppText style={[s.typeCaption, { color: c.textMuted }]}>
          App name · 36 / 800 / spacing 8
        </AppText>

        <View style={[s.typeDivider, { backgroundColor: c.border }]} />

        <AppText style={{ color: c.text, fontSize: 40, fontWeight: "800" }}>1,240</AppText>
        <AppText style={[s.typeCaption, { color: c.textMuted }]}>
          Score · 40 / 800 / tabular nums
        </AppText>

        <View style={[s.typeDivider, { backgroundColor: c.border }]} />

        <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 2 }}>
          <AppText style={{ color: PALETTE.accent, fontSize: 28, fontWeight: "800" }}>×</AppText>
          <AppText
            style={{ color: PALETTE.accent, fontSize: 52, fontWeight: "900", lineHeight: 58 }}
          >
            18
          </AppText>
        </View>
        <AppText style={[s.typeCaption, { color: c.textMuted }]}>
          Factor X · 52 / 900 / accent color
        </AppText>

        <View style={[s.typeDivider, { backgroundColor: c.border }]} />

        <AppText style={{ color: c.textMuted, fontSize: 20, fontWeight: "600", letterSpacing: 1 }}>
          05:32
        </AppText>
        <AppText style={[s.typeCaption, { color: c.textMuted }]}>Timer · 20 / 600 / muted</AppText>
      </View>
    </View>
  );
};

// ─── MODALS SCREEN ────────────────────────────────────────────────────────────

const ModalsScreen = ({ c, isDark, scheme, levels }: ScreenProps) => {
  const easyColor = scheme.easy;

  return (
    <View style={[s.screen, { backgroundColor: c.bg }]}>
      <AppText style={[s.pageTitle, { color: c.text }]}>Modals</AppText>
      <AppText style={[s.tokenSubtitle, { color: c.textMuted }]}>
        Confirmation dialogs · Game complete · No clues
      </AppText>

      {/* ── Exit confirmation ── */}
      <View style={{ height: verticalScale(32) }} />
      <AppText style={[s.sectionLabel, { color: c.textMuted }]}>EXIT CONFIRMATION</AppText>
      <View style={{ height: verticalScale(16) }} />

      <View style={s.modalSceneWrap}>
        {/* Dimmed backdrop */}
        <View style={[s.modalBackdrop, { backgroundColor: isDark ? "#00000088" : "#1A1A3844" }]} />

        {/* Modal card */}
        <View
          style={[
            s.modalCard,
            {
              backgroundColor: c.surface,
              borderColor: c.border,
              shadowColor: isDark ? "#000" : "#5B6AF0",
            },
          ]}
        >
          {/* Icon */}
          <View style={[s.modalIconWrap, { backgroundColor: PALETTE.accentLight }]}>
            <AppText style={{ fontSize: 26 }}>🚪</AppText>
          </View>

          <AppText style={[s.modalTitle, { color: c.text }]}>Leave the game?</AppText>
          <AppText style={[s.modalMessage, { color: c.textMuted }]}>
            Your current progress will be lost. Are you sure you want to exit?
          </AppText>

          <View style={s.modalBtnRow}>
            {/* Cancel */}
            <View
              style={[s.modalBtnOutline, { borderColor: c.border, backgroundColor: c.surface2 }]}
            >
              <AppText style={[s.modalBtnOutlineText, { color: c.textMuted }]}>Stay</AppText>
            </View>
            {/* Confirm */}
            <View style={[s.modalBtnFilled, { backgroundColor: PALETTE.accent }]}>
              <AppText style={s.modalBtnFilledText}>Leave</AppText>
            </View>
          </View>
        </View>
      </View>

      {/* ── Game complete ── */}
      <View style={{ height: verticalScale(40) }} />
      <AppText style={[s.sectionLabel, { color: c.textMuted }]}>GAME COMPLETE</AppText>
      <View style={{ height: verticalScale(16) }} />

      <View style={s.modalSceneWrap}>
        <View style={[s.modalBackdrop, { backgroundColor: isDark ? "#00000088" : "#1A1A3844" }]} />

        <View
          style={[
            s.modalCard,
            {
              backgroundColor: c.surface,
              borderColor: c.border,
              shadowColor: isDark ? "#000" : "#5B6AF0",
            },
          ]}
        >
          {/* Icon */}
          <View style={[s.modalIconWrap, { backgroundColor: easyColor + "33" }]}>
            <AppText style={{ fontSize: 26 }}>🎉</AppText>
          </View>

          <AppText style={[s.modalTitle, { color: c.text }]}>Puzzle Complete!</AppText>

          {/* Stats row */}
          <View style={[s.modalStatsRow, { backgroundColor: c.surface2, borderColor: c.border }]}>
            <View style={s.modalStat}>
              <AppText style={[s.modalStatValue, { color: c.text }]}>1,840</AppText>
              <AppText style={[s.modalStatLabel, { color: c.textMuted }]}>Score</AppText>
            </View>
            <View style={[s.modalStatDivider, { backgroundColor: c.border }]} />
            <View style={s.modalStat}>
              <AppText style={[s.modalStatValue, { color: c.text }]}>04:22</AppText>
              <AppText style={[s.modalStatLabel, { color: c.textMuted }]}>Time</AppText>
            </View>
            <View style={[s.modalStatDivider, { backgroundColor: c.border }]} />
            <View style={s.modalStat}>
              <AppText style={[s.modalStatValue, { color: c.text }]}>1</AppText>
              <AppText style={[s.modalStatLabel, { color: c.textMuted }]}>Errors</AppText>
            </View>
          </View>

          {/* Factor pill */}
          <View style={[s.modalFactorRow]}>
            <AppText style={[s.modalFactorLabel, { color: c.textMuted }]}>Factor</AppText>
            <View style={[s.factorPillSmall, { backgroundColor: PALETTE.accentLight }]}>
              <AppText style={[s.factorPillText, { color: PALETTE.accent }]}>× 18</AppText>
            </View>
          </View>

          <View style={[s.modalBtnFilled, { backgroundColor: PALETTE.accent, marginTop: 8 }]}>
            <AppText style={s.modalBtnFilledText}>Continue</AppText>
          </View>
        </View>
      </View>

      {/* ── No clues ── */}
      <View style={{ height: verticalScale(40) }} />
      <AppText style={[s.sectionLabel, { color: c.textMuted }]}>NO CLUES LEFT</AppText>
      <View style={{ height: verticalScale(16) }} />

      <View style={s.modalSceneWrap}>
        <View style={[s.modalBackdrop, { backgroundColor: isDark ? "#00000088" : "#1A1A3844" }]} />

        <View
          style={[
            s.modalCard,
            {
              backgroundColor: c.surface,
              borderColor: c.border,
              shadowColor: isDark ? "#000" : "#5B6AF0",
            },
          ]}
        >
          <View style={[s.modalIconWrap, { backgroundColor: "#FEF3C7" }]}>
            <AppText style={{ fontSize: 26 }}>💡</AppText>
          </View>

          <AppText style={[s.modalTitle, { color: c.text }]}>No clues left</AppText>
          <AppText style={[s.modalMessage, { color: c.textMuted }]}>
            {`You've used all your clues for this game. Keep going — you've got this!`}
          </AppText>

          <View style={[s.modalBtnFilled, { backgroundColor: PALETTE.accent, marginTop: 8 }]}>
            <AppText style={s.modalBtnFilledText}>Got it</AppText>
          </View>
        </View>
      </View>

      <View style={{ height: verticalScale(40) }} />
    </View>
  );
};

// ─── ICONS SCREEN ────────────────────────────────────────────────────────────

const IconsScreen = ({ c, isDark }: { c: C; isDark: boolean }) => {
  const [chosen, setChosen] = useState<string | null>(null);

  const ACCENT = PALETTE.accent;
  const ACCENT_SOFT = PALETTE.accentSoft;
  const ACCENT_LIGHT = PALETTE.accentLight;
  const BG_DARK = "#0D0D1B";
  const BORDER_DARK = "#28284A";

  // ── Option A: Minimal Grid Mark ──────────────────────────────────────────
  const GridMarkIcon = ({ size }: { size: number }) => {
    const cell = Math.round(size / 3);
    const filled = { row: 2, col: 2 }; // bottom-right cell is accent-filled
    return (
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size * 0.22,
          backgroundColor: BG_DARK,
          overflow: "hidden",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <View style={{ flexDirection: "column" }}>
          {[0, 1, 2].map((row) => (
            <View key={row} style={{ flexDirection: "row" }}>
              {[0, 1, 2].map((col) => {
                const isFilledCell = row === filled.row && col === filled.col;
                const isRightBorder = col < 2;
                const isBottomBorder = row < 2;
                return (
                  <View
                    key={col}
                    style={{
                      width: cell,
                      height: cell,
                      backgroundColor: isFilledCell ? ACCENT : "transparent",
                      borderRightWidth: isRightBorder ? 1.5 : 0,
                      borderBottomWidth: isBottomBorder ? 1.5 : 0,
                      borderColor: ACCENT_SOFT + "99",
                    }}
                  />
                );
              })}
            </View>
          ))}
        </View>
      </View>
    );
  };

  // ── Option B: Single Digit ────────────────────────────────────────────────
  const DigitIcon = ({ size }: { size: number }) => (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.22,
        backgroundColor: BG_DARK,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: size * 0.035,
        borderColor: BORDER_DARK,
      }}
    >
      <AppText
        style={{
          color: ACCENT,
          fontSize: size * 0.58,
          fontWeight: "800",
          lineHeight: size * 0.65,
        }}
      >
        9
      </AppText>
    </View>
  );

  // ── Option C: Dot Grid ────────────────────────────────────────────────────
  const DotGridIcon = ({ size }: { size: number }) => {
    const dot = Math.round(size * 0.12); //
    const gap = Math.round(size * 0.09); //
    const dotPositions = [
      [0, 0],
      [0, 1],
      [0, 2],
      [1, 0],
      [1, 1],
      [1, 2],
      [2, 0],
      [2, 1],
      [2, 2],
    ];
    return (
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size * 0.22,
          backgroundColor: BG_DARK,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            width: dot * 3 + gap * 2,
            gap,
          }}
        >
          {dotPositions.map(([row, col], i) => {
            const isCenter = row === 1 && col === 1;
            const isEdge = row === 0 || row === 2 || col === 0 || col === 2;
            const bg = isCenter ? ACCENT : isEdge ? ACCENT_SOFT + "88" : ACCENT_SOFT;
            const dotSize = isCenter ? dot * 1.35 : isEdge ? dot * 0.85 : dot;
            const margin = isCenter ? -(dot * 0.35) / 2 : isEdge ? dot * 0.075 : 0;
            return (
              <View
                key={i}
                style={{
                  width: dot,
                  height: dot,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <View
                  style={{
                    width: dotSize,
                    height: dotSize,
                    borderRadius: dotSize / 2,
                    backgroundColor: bg,
                    margin,
                  }}
                />
              </View>
            );
          })}
        </View>
      </View>
    );
  };

  // ── Option D: Sudoku S Monogram ───────────────────────────────────────────
  const MonogramIcon = ({ size }: { size: number }) => {
    const block = Math.round(size * 0.12);
    const gap = Math.round(size * 0.025);
    // S shape: top bar, top-right gap, middle bar, bottom-left gap, bottom bar
    // Using 5-row, 3-col block grid
    const sMap = [
      [1, 1, 1], // top bar
      [1, 0, 0], // top-left
      [1, 1, 1], // middle bar
      [0, 0, 1], // bottom-right
      [1, 1, 1], // bottom bar
    ];
    return (
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size * 0.22,
          backgroundColor: BG_DARK,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <View style={{ gap }}>
          {sMap.map((row, ri) => (
            <View key={ri} style={{ flexDirection: "row", gap }}>
              {row.map((filled, ci) => (
                <View
                  key={ci}
                  style={{
                    width: block,
                    height: block,
                    borderRadius: 3,
                    backgroundColor: filled ? ACCENT : "transparent",
                  }}
                />
              ))}
            </View>
          ))}
        </View>
      </View>
    );
  };

  const OPTIONS = [
    {
      key: "A",
      label: "A — Grid Mark",
      desc: "Minimalist 3×3 grid with one accent-filled cell. Clean, instantly recognizable as Sudoku.",
      recommended: true,
      Icon: GridMarkIcon,
    },
    {
      key: "B",
      label: "B — Single Digit",
      desc: "The number 9 centered on dark navy. Bold and type-forward. Works great at small sizes.",
      recommended: false,
      Icon: DigitIcon,
    },
    {
      key: "C",
      label: "C — Dot Grid",
      desc: "Nine dots in 3×3 layout. Center dot is accent indigo, corners fade out. Modern and subtle.",
      recommended: true,
      Icon: DotGridIcon,
    },
    {
      key: "D",
      label: "D — S Monogram",
      desc: "A bold 'S' built from Sudoku grid blocks. Unique and ownable. More abstract.",
      recommended: false,
      Icon: MonogramIcon,
    },
  ];

  return (
    <View style={[s.screen, { backgroundColor: c.bg }]}>
      <AppText style={[s.pageTitle, { color: c.text }]}>App Icon</AppText>
      <AppText style={[s.tokenSubtitle, { color: c.textMuted }]}>
        Tap an option to select it. Recommended options are marked.
      </AppText>

      <View style={{ height: verticalScale(24) }} />

      {OPTIONS.map((opt) => {
        const isChosen = chosen === opt.key;
        return (
          <Pressable
            key={opt.key}
            onPress={() => setChosen(opt.key)}
            style={[
              s.iconOptionCard,
              {
                backgroundColor: c.surface,
                borderColor: isChosen ? ACCENT : c.border,
                borderWidth: isChosen ? 2 : 1,
              },
            ]}
          >
            {/* Header row */}
            <View style={s.iconOptionHeader}>
              <AppText style={[s.iconOptionLabel, { color: isChosen ? ACCENT : c.text }]}>
                {opt.label}
              </AppText>
              <View style={{ flexDirection: "row", gap: 6, alignItems: "center" }}>
                {opt.recommended && (
                  <View style={[s.recommendedBadge, { backgroundColor: ACCENT_LIGHT }]}>
                    <AppText style={[s.recommendedText, { color: ACCENT }]}>Recommended</AppText>
                  </View>
                )}
                {isChosen && (
                  <View style={[s.chosenBadge, { backgroundColor: ACCENT }]}>
                    <AppText style={s.chosenBadgeText}>Selected</AppText>
                  </View>
                )}
              </View>
            </View>

            <AppText style={[s.iconOptionDesc, { color: c.textMuted }]}>{opt.desc}</AppText>

            {/* Icon size previews */}
            <View style={s.iconSizeRow}>
              <View style={s.iconSizeItem}>
                <opt.Icon size={28} />
                <AppText style={[s.iconSizeLabel, { color: c.textMuted }]}>28</AppText>
              </View>
              <View style={s.iconSizeItem}>
                <opt.Icon size={48} />
                <AppText style={[s.iconSizeLabel, { color: c.textMuted }]}>48</AppText>
              </View>
              <View style={s.iconSizeItem}>
                <opt.Icon size={80} />
                <AppText style={[s.iconSizeLabel, { color: c.textMuted }]}>80</AppText>
              </View>
              <View style={s.iconSizeItem}>
                <opt.Icon size={120} />
                <AppText style={[s.iconSizeLabel, { color: c.textMuted }]}>120</AppText>
              </View>
            </View>

            {/* Splash screen mockup */}
            <AppText style={[s.splashLabel, { color: c.textMuted }]}>Splash preview</AppText>
            <View style={s.splashMockup}>
              <View
                style={[
                  s.splashPhone,
                  { backgroundColor: BG_DARK, borderColor: isDark ? "#333" : "#ccc" },
                ]}
              >
                <opt.Icon size={72} />
              </View>
            </View>
          </Pressable>
        );
      })}

      {chosen && (
        <View
          style={[
            s.selectionSummary,
            { backgroundColor: ACCENT_LIGHT, borderColor: ACCENT + "44" },
          ]}
        >
          <AppText style={[s.selectionText, { color: ACCENT }]}>
            Option {chosen} selected. Build this in Figma using your accent color{" "}
            <AppText style={{ fontWeight: "800" }}>#5B6AF0</AppText> on dark navy{" "}
            <AppText style={{ fontWeight: "800" }}>#0D0D1B</AppText>.
          </AppText>
        </View>
      )}

      <View style={{ height: verticalScale(40) }} />
    </View>
  );
};

// ─── STYLES ───────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  // Shell
  topBar: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backBtn: {
    width: 40,
    alignItems: "flex-start",
    justifyContent: "center",
  },
  topBarTitle: {
    fontSize: 15,
    fontWeight: "600",
    letterSpacing: 0.3,
  },

  // Color scheme picker
  pickerWrap: {
    paddingTop: 10,
    paddingBottom: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  pickerLabel: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  pickerRow: {
    flexDirection: "row",
    paddingHorizontal: 12,
    gap: 8,
  },
  schemePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  schemeDots: {
    flexDirection: "row",
    gap: 3,
    alignItems: "center",
  },
  schemeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  schemeName: {
    fontSize: 12,
    fontWeight: "600",
  },

  // Tabs
  tabBar: {
    flexDirection: "row",
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  tabBtn: {
    flex: 1,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
  },
  tabLabel: {
    fontSize: 13,
    fontWeight: "600",
    letterSpacing: 0.2,
  },

  // Common
  screen: {
    padding: H_PAD,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  pageTitle: {
    fontSize: 30,
    fontWeight: "800",
  },

  // Home
  homeHero: {
    alignItems: "center",
    paddingTop: 28,
    gap: 6,
  },
  appName: {
    fontSize: 42,
    fontWeight: "800",
    letterSpacing: 10,
  },
  appTagline: {
    fontSize: 14,
    letterSpacing: 0.3,
  },
  levelCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 10,
    gap: scale(14),
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 2,
  },
  levelDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  levelCardName: {
    fontSize: 17,
    fontWeight: "600",
  },
  levelCardSub: {
    fontSize: 13,
  },
  levelArrow: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  homeNav: {
    flexDirection: "row",
    gap: 8,
  },
  homeNavBtn: {
    flex: 1,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    borderWidth: 1,
  },
  homeNavLabel: {
    fontSize: 13,
    fontWeight: "500",
  },

  // Game
  gameBar: {
    flexDirection: "row",
    alignItems: "center",
    height: 52,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 12,
  },
  levelPill: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 20,
    alignSelf: "center",
  },
  levelPillDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  levelPillText: {
    fontSize: 13,
    fontWeight: "700",
  },
  timerLabel: {
    fontSize: 15,
    fontWeight: "600",
    letterSpacing: 1,
    width: 50,
    textAlign: "right",
  },
  scoreCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 18,
    paddingVertical: 16,
    gap: 10,
  },
  scoreBlock: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  scoreCaption: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.2,
  },
  scoreNum: {
    fontSize: 28,
    fontWeight: "800",
  },
  factorPill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 18,
    gap: 1,
  },
  factorX: {
    fontSize: 22,
    fontWeight: "800",
    lineHeight: 38,
  },
  factorNum: {
    fontSize: 38,
    fontWeight: "900",
  },
  dotRow: {
    flexDirection: "row",
    gap: 5,
    marginTop: 2,
  },
  errorDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  boardWrap: {
    borderRadius: 16,
    borderWidth: 1.5,
    overflow: "hidden",
    alignSelf: "center",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 14,
    elevation: 4,
  },
  cell: {
    alignItems: "center",
    justifyContent: "center",
  },
  clueRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingLeft: 2,
  },
  clueCaption: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  clueDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  numPad: {
    flexDirection: "row",
    justifyContent: "center",
  },
  padBtn: {
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
    elevation: 1,
  },
  padBtnNum: {
    fontSize: 20,
    fontWeight: "700",
  },

  // Stats
  statGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  statCard: {
    width: (SW - H_PAD * 2 - 10) / 2,
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    gap: 4,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 1,
  },
  statCardValue: {
    fontSize: 30,
    fontWeight: "800",
  },
  statCardLabel: {
    fontSize: 12,
    fontWeight: "500",
  },
  levelStatRow: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 10,
    overflow: "hidden",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 1,
  },
  levelStatBar: {
    width: 4,
    alignSelf: "stretch",
  },
  levelStatName: {
    fontSize: 16,
    fontWeight: "600",
  },
  levelStatMeta: {
    fontSize: 12,
  },
  streakBadge: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 12,
    marginRight: 14,
  },
  expandBody: {
    width: "100%",
    paddingHorizontal: 14,
    paddingBottom: 16,
    paddingTop: 14,
    gap: scale(14),
  },
  expandGrid: {
    flexDirection: "row",
    gap: 8,
  },
  expandTile: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    gap: 4,
  },
  expandTileValue: {
    fontSize: 18,
    fontWeight: "800",
  },
  expandTileLabel: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  expandStreakRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  expandStreakLabel: {
    fontSize: 12,
    fontWeight: "600",
    flex: 1,
  },
  expandStreakDots: {
    flexDirection: "row",
    gap: 5,
  },
  expandStreakDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },

  // Tokens
  tokenSubtitle: {
    fontSize: 14,
    lineHeight: 22,
    marginTop: 6,
  },
  swatchGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: scale(12),
  },
  swatchItem: {
    width: (SW - H_PAD * 2 - 12 * 2) / 3,
    alignItems: "center",
    gap: 4,
  },
  swatch: {
    width: "100%",
    height: 52,
    borderRadius: 12,
    borderWidth: 1,
  },
  swatchName: {
    fontSize: 10,
    fontWeight: "600",
    textAlign: "center",
  },
  swatchHex: {
    fontSize: 9,
    textAlign: "center",
  },
  typeSample: {
    padding: 20,
    borderRadius: 18,
    borderWidth: 1,
    gap: 2,
  },
  typeCaption: {
    fontSize: 11,
    marginTop: 2,
  },
  typeDivider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: 18,
    marginHorizontal: -20,
  },

  // Modals
  modalSceneWrap: {
    borderRadius: 20,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 32,
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFill,
    borderRadius: 20,
  },
  modalCard: {
    width: "100%",
    borderRadius: 24,
    borderWidth: 1,
    padding: 24,
    alignItems: "center",
    gap: scale(12),
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 6,
  },
  modalIconWrap: {
    width: 60,
    height: 60,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "800",
    textAlign: "center",
    letterSpacing: 0.2,
  },
  modalMessage: {
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
  },
  modalBtnRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 8,
    width: "100%",
  },
  modalBtnOutline: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  modalBtnOutlineText: {
    fontSize: 15,
    fontWeight: "600",
  },
  modalBtnFilled: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  modalBtnFilledText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  modalStatsRow: {
    flexDirection: "row",
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
    width: "100%",
    marginTop: 4,
  },
  modalStat: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 14,
    gap: 4,
  },
  modalStatValue: {
    fontSize: 20,
    fontWeight: "800",
  },
  modalStatLabel: {
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 0.8,
  },
  modalStatDivider: {
    width: StyleSheet.hairlineWidth,
    alignSelf: "stretch",
    marginVertical: 10,
  },
  modalFactorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 2,
  },
  modalFactorLabel: {
    fontSize: 13,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  factorPillSmall: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 12,
  },
  factorPillText: {
    fontSize: 16,
    fontWeight: "800",
  },

  // Icons
  iconOptionCard: {
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
    gap: scale(14),
  },
  iconOptionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 8,
  },
  iconOptionLabel: {
    fontSize: 16,
    fontWeight: "700",
  },
  iconOptionDesc: {
    fontSize: 13,
    lineHeight: 20,
  },
  recommendedBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  recommendedText: {
    fontSize: 11,
    fontWeight: "700",
  },
  chosenBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
  },
  chosenBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#fff",
  },
  iconSizeRow: {
    flexDirection: "row",
    gap: scale(18),
    alignItems: "flex-end",
    paddingVertical: 4,
  },
  iconSizeItem: {
    alignItems: "center",
    gap: 6,
  },
  iconSizeLabel: {
    fontSize: 10,
    fontWeight: "600",
  },
  splashLabel: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.2,
    marginTop: 4,
  },
  splashMockup: {
    alignItems: "center",
  },
  splashPhone: {
    width: 120,
    height: 200,
    borderRadius: 18,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  selectionSummary: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginTop: 8,
  },
  selectionText: {
    fontSize: 13,
    lineHeight: 20,
  },
});

export default DesignPreview;
