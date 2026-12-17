import { NamedStyles, Styles, TColors } from "@/constants/types";
import { useColorMode } from "@/context/ColorModeContext";
import { useMemo } from "react";

export default function <T extends NamedStyles<T>>(
  createStyles: (colors: TColors) => T,
): Styles<T> {
  const { colors } = useColorMode();

  const styles = useMemo(() => createStyles(colors), [colors, createStyles]);

  return { colors, styles };
}
