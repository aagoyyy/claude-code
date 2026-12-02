import {Composition} from 'remotion';
import {BrooksLaw, FPS, DURATION} from './BrooksLaw';

export const Root = () => (
  <Composition
    id="BrooksLaw"
    component={BrooksLaw}
    durationInFrames={Math.round(DURATION * FPS)}
    fps={FPS}
    width={1920}
    height={1080}
  />
);
