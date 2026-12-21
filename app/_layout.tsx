import { ErrorBoundary } from "@/components/shared/ErrorBoundary";
import { ColorModeProvider } from "@/context/ColorModeContext";
import migrations from "@/drizzle/migrations";
import "@/i18n";
import { loadStoredLanguage } from "@/i18n/language";
import { initializeDbInstance, savedGamesService } from "@/store/dbServices";
import * as schema from "@/store/schema";
import { useBoardStore, useDailyStore, useGameScoresStore } from "@/store/store_zustand";
import { initAnalytics, track } from "@/utils/analytics";
import { migrateSettings } from "@/utils/migrateSettings";
import { startWidgetSync } from "@/utils/widgetSync";
import * as Sentry from "@sentry/react-native";
import { drizzle, ExpoSQLiteDatabase } from "drizzle-orm/expo-sqlite";
import { migrate } from "drizzle-orm/expo-sqlite/migrator";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import * as SQLite from "expo-sqlite";

Sentry.init({
  dsn: "https://b497b090da90d9b1957dede6c195fcfc@o4511886902689792.ingest.us.sentry.io/4511886947057664",
  environment: __DEV__ ? "development" : "production",

  // Adds more context data to events (IP address, cookies, user, etc.)
  // For more information, visit: https://docs.sentry.io/platforms/react-native/data-management/data-collected/
  sendDefaultPii: false,

  // Enable Logs
  enableLogs: true,

  // uncomment the line below to enable Spotlight (https://spotlightjs.com)
  // spotlight: __DEV__,
});

const DB_NAME = "sudoku.db";

SplashScreen.preventAutoHideAsync();

export default Sentry.wrap(function RootLayout() {
  const [fontsLoaded] = useFonts({
    SpaceMonoBold: require("../assets/fonts/SpaceMono-Bold.ttf"),
  });

  const initializeDB = async (rawDb: SQLite.SQLiteDatabase) => {
    try {
      initializeDbInstance(rawDb);
      const drizzleDB = drizzle(rawDb, { schema });
      await migrate(drizzleDB, migrations);
      await seedInitialData(drizzleDB);
      await migrateSettings();
      await useGameScoresStore.getState().loadFromDatabase();
      await useDailyStore.getState().loadDaily();
      await loadStoredLanguage();
      await startWidgetSync();
      await initAnalytics();

      track("app_open", {
        total_games: useGameScoresStore.getState().globalScores.totalGames,
        daily_status: useDailyStore.getState().today?.status ?? "none",
      });

      // TEMP: hardcoded stats for screenshot — remove after
      // __DEV__ && setDumbGlobalScores();

      const savedGame = await savedGamesService.load();
      if (savedGame) {
        useBoardStore.getState().setHasSavedGame(true);
        useBoardStore.getState().setSavedGameLevel(savedGame.level ?? null);
      }

      __DEV__ && console.log("DB initialized");
    } catch (error) {
      __DEV__ && console.log(error);
      Sentry.captureException(error);
    } finally {
      await SplashScreen.hideAsync();
    }
  };

  if (!fontsLoaded) return null;

  const seedInitialData = async (db: ExpoSQLiteDatabase<typeof schema>) => {
    const levels = [
      { level: 1, name: "Easy" },
      { level: 2, name: "Medium" },
      { level: 3, name: "Hard" },
      { level: 4, name: "Expert" },
    ];

    for (const levelData of levels) {
      await db.insert(schema.levelStats).values(levelData).onConflictDoNothing();
    }

    await db.insert(schema.globalStats).values({ id: 1 }).onConflictDoNothing();
  };

  return (
    <ErrorBoundary>
      <SQLite.SQLiteProvider databaseName={DB_NAME} onInit={initializeDB}>
        <ColorModeProvider>
          <Stack screenOptions={{ contentStyle: { backgroundColor: "#14142A" } }}>
            <Stack.Screen name="index" options={{ headerShown: false, title: "Home" }} />
            <Stack.Screen
              name="Game"
              options={{ headerShown: false, title: "Game", gestureEnabled: false }}
            />
            <Stack.Screen name="Stats" options={{ headerShown: false, title: "Stats" }} />
            <Stack.Screen
              name="Instructions"
              options={{ headerShown: false, title: "Instructions" }}
            />
            <Stack.Screen name="Settings" options={{ headerShown: false, title: "Settings" }} />
            <Stack.Screen name="Daily" options={{ headerShown: false, title: "Daily" }} />
            {__DEV__ && (
              <Stack.Screen
                name="DesignPreview"
                options={{ headerShown: false, title: "DesignPreview" }}
              />
            )}
          </Stack>
        </ColorModeProvider>
      </SQLite.SQLiteProvider>
    </ErrorBoundary>
  );
});
