import {Composition} from 'remotion';
import {BrooksLaw, FPS, DURATION} from './BrooksLaw';
import {BrooksLaw3D} from './BrooksLaw3D';
import {BrooksLawMG} from './BrooksLawMG';

export const Root = () => (
  <>
  <Composition
    id="BrooksLaw"
    component={BrooksLaw}
    durationInFrames={Math.round(DURATION * FPS)}
    fps={FPS}
    width={1920}
    height={1080}
  />
  <Composition id="BrooksLaw3D" component={BrooksLaw3D} durationInFrames={Math.round(DURATION * FPS)} fps={FPS} width={1920} height={1080} />
  <Composition id="BrooksLawMG" component={BrooksLawMG} durationInFrames={Math.round(DURATION * FPS)} fps={FPS} width={1920} height={1080} />
  </>
);
