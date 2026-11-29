import React from "react";
import { Composition } from "remotion";
import { Explainer } from "./Explainer";
import { TOTAL } from "./lib";
import { SaasPromo } from "./saas/SaasPromo";
import { StoryPromo } from "./story/StoryPromo";
import { StoryBiz } from "./biz/StoryBiz";
import { StoryBiz2, BIZ2_SECONDS } from "./biz2/StoryBiz2";
import { StoryBiz3, BIZ3_SECONDS } from "./biz3/StoryBiz3";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="StoryBiz3"
      component={StoryBiz3}
      durationInFrames={Math.round((BIZ3_SECONDS + 0.9) * 60)}
      fps={60}
      width={1080}
      height={1920}
    />
    <Composition
      id="StoryBiz2"
      component={StoryBiz2}
      durationInFrames={Math.round(BIZ2_SECONDS * 60)}
      fps={60}
      width={1080}
      height={1920}
    />
    <Composition
      id="StoryBiz"
      component={StoryBiz}
      durationInFrames={1350}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="SaasStory"
      component={StoryPromo}
      durationInFrames={1260}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="SaasPromo"
      component={SaasPromo}
      durationInFrames={480}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="ChatGPTExplainer"
      component={Explainer}
      durationInFrames={TOTAL}
      fps={30}
      width={1920}
      height={1080}
    />
  </>
);
