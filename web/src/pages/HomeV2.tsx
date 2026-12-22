import { EyeDive } from "@/components/v2/EyeDive";
import { Morning } from "@/components/v2/Morning";
import { LaneWalk } from "@/components/v2/LaneWalk";
import { PoolRipple } from "@/components/v2/PoolRipple";
import { ShopRail } from "@/components/v2/ShopRail";
import { BlueHour } from "@/components/v2/BlueHour";
import { DinnerLights } from "@/components/v2/DinnerLights";
import { LanternNight } from "@/components/v2/LanternNight";
import { Goodnight } from "@/components/v2/Goodnight";
import { DayClock } from "@/components/v2/Chapter";
import { FlyProvider } from "@/components/v2/fly";
import { FindUs, KindWords } from "@/components/HomeSections";
import { site } from "@/content/site";
import { usePageMeta } from "@/lib/meta";

/**
 * Home v2, "A day under the eye": one day at IOS from 07:30 to 02:00, as the blue eye that
 * watches over every house sees it. Content lives in src/content/homeV2.ts.
 */
export default function HomeV2() {
  usePageMeta(undefined, `${site.name}: spend a day in a hand-built Greek village on Egypt's North Coast, from a slow morning to the bar that never closes.`);

  return (
    <FlyProvider>
      <EyeDive />
      <Morning />
      <LaneWalk />
      <PoolRipple />
      <ShopRail />
      <BlueHour />
      <DinnerLights />
      <LanternNight />
      <Goodnight />
      <KindWords />
      <FindUs />
      <DayClock />
    </FlyProvider>
  );
}
