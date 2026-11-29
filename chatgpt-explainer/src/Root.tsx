import React from "react";
import { Composition } from "remotion";
import { Explainer } from "./Explainer";
import { TOTAL } from "./lib";
import { SaasPromo } from "./saas/SaasPromo";
import { StoryPromo } from "./story/StoryPromo";

export const RemotionRoot: React.FC = () => (
  <>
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
