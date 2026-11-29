import React from "react";
import { Composition } from "remotion";
import { Explainer } from "./Explainer";
import { TOTAL } from "./lib";
import { SaasPromo } from "./saas/SaasPromo";
import { StoryPromo } from "./story/StoryPromo";
import { StoryBiz } from "./biz/StoryBiz";

export const RemotionRoot: React.FC = () => (
  <>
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
