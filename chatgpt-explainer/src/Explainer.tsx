import React from "react";
import { Series } from "remotion";
import { DUR } from "./lib";
import { Hook } from "./scenes/Hook";
import { Tokens } from "./scenes/Tokens";
import { Predict } from "./scenes/Predict";
import { Training } from "./scenes/Training";
import { Attention } from "./scenes/Attention";
import { Feedback } from "./scenes/Feedback";
import { Outro } from "./scenes/Outro";

export const Explainer: React.FC = () => (
  <Series>
    <Series.Sequence durationInFrames={DUR.hook}><Hook /></Series.Sequence>
    <Series.Sequence durationInFrames={DUR.tokens}><Tokens /></Series.Sequence>
    <Series.Sequence durationInFrames={DUR.predict}><Predict /></Series.Sequence>
    <Series.Sequence durationInFrames={DUR.training}><Training /></Series.Sequence>
    <Series.Sequence durationInFrames={DUR.attention}><Attention /></Series.Sequence>
    <Series.Sequence durationInFrames={DUR.feedback}><Feedback /></Series.Sequence>
    <Series.Sequence durationInFrames={DUR.outro}><Outro /></Series.Sequence>
  </Series>
);
