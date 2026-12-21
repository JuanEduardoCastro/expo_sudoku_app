import { requireOptionalNativeModule } from "expo";

type DailyWidgetModule = {
  setData(json: string): Promise<void>;
};

export default requireOptionalNativeModule<DailyWidgetModule>("DailyWidget");
