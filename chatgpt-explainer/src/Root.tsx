import React from "react";
import { Composition } from "remotion";
import { Explainer } from "./Explainer";
import { TOTAL } from "./lib";

export const RemotionRoot: React.FC = () => (
  <Composition
    id="ChatGPTExplainer"
    component={Explainer}
    durationInFrames={TOTAL}
    fps={30}
    width={1920}
    height={1080}
  />
);
