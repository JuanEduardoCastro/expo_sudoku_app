import { LEVEL_CONFIG, TEST_LEVEL } from "@/constants/levels";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";

const useLevel = (levelId: number) => {
  const { t } = useTranslation();
  const levelData = useMemo(() => {
    const config = LEVEL_CONFIG[levelId] ?? TEST_LEVEL;
    return {
      levelString: t(`levels.${config.slug}.name`),
      clueCount: config.clues,
      scoreMultiply: config.scoreMultiplier,
      difficulty: config.difficulty,
    };
  }, [levelId, t]);
  return levelData;
};

export default useLevel;
