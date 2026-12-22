import { EyeDive } from "@/components/v2/EyeDive";
import { DayStage } from "@/components/v2/DayStage";
import { AfterDay } from "@/components/v2/AfterDay";
import { FlyProvider } from "@/components/v2/fly";
import { FindUs, KindWords } from "@/components/HomeSections";
import { site } from "@/content/site";
import { usePageMeta } from "@/lib/meta";

/**
 * Home v2, "A day under the eye": the blue eye wakes, you dive through its pupil into the
 * morning, and the day plays as one film from 07:30 to 02:00, driven by a clock that sweeps each
 * new hour into view. Content lives in src/content/homeV2.ts.
 */
export default function HomeV2() {
  usePageMeta(undefined, `${site.name}: spend a day in a hand-built Greek village on Egypt's North Coast, from a slow morning to the bar that never closes.`);

  return (
    <FlyProvider>
      <EyeDive />
      <DayStage />
      <AfterDay />
      <KindWords />
      <FindUs />
    </FlyProvider>
  );
}
