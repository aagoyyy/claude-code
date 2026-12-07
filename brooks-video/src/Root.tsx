import {Composition} from 'remotion';
import {BrooksLaw, FPS, DURATION} from './BrooksLaw';
import {BrooksLaw3D} from './BrooksLaw3D';
import {BrooksLawMG} from './BrooksLawMG';
import {BrooksLaw25D, DURATION as DUR25} from './BrooksLaw25D';
import {BrooksLaw25DVertical} from './BrooksLaw25DVertical';
import {CharacterSheet, Turntable} from './CharacterSheet';
import {ProCharacterSheet, ProTurntable, ProVecPreview, ProGaitStrip} from './ProCharacterSheet';
import {ArmTest} from './character/spike/ArmTest';
import {BrooksLawPro} from './BrooksLawPro';
import {SpikeBrooksTest} from './character/spike/SpikeBrooksTest';
import {SpikeViews, SpikeTurntable, SpikeSweep, SpikeOverlay, SpikeSweepB, SpikeHeadZoom} from './character/spike/SpikeCompare';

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
  <Composition id="BrooksLaw25D" component={BrooksLaw25D} durationInFrames={Math.round(DUR25 * FPS)} fps={FPS} width={1920} height={1080} />
  <Composition id="BrooksLaw25DVertical" component={BrooksLaw25DVertical} durationInFrames={Math.round(DUR25 * FPS)} fps={FPS} width={1080} height={1920} />
  <Composition id="CharacterSheetPro" component={CharacterSheet} defaultProps={{look: 'pro' as const}} durationInFrames={180} fps={FPS} width={1920} height={1080} />
  <Composition id="TurntablePro" component={Turntable} defaultProps={{look: 'pro' as const}} durationInFrames={180} fps={FPS} width={1920} height={1080} />
  <Composition id="ProVecPreview" component={ProVecPreview} durationInFrames={30} fps={FPS} width={1920} height={1080} />
  <Composition id="ProVecSheet" component={ProCharacterSheet} defaultProps={{vec: true}} durationInFrames={180} fps={FPS} width={1920} height={1080} />
  <Composition id="ProVecTurntable" component={ProTurntable} defaultProps={{vec: true}} durationInFrames={180} fps={FPS} width={1920} height={1080} />
  <Composition id="ProWalkStrip" component={ProGaitStrip} defaultProps={{vec: true}} durationInFrames={1} fps={FPS} width={1920} height={1080} />
  <Composition id="ProRunStrip" component={ProGaitStrip} defaultProps={{vec: true, run: true}} durationInFrames={1} fps={FPS} width={1920} height={1080} />
  {/* Phase 0 spike: A (per-view art) vs B (3D skeleton -> flat vector) */}
  <Composition id="ArmTest" component={ArmTest} durationInFrames={1} fps={FPS} width={1920} height={1080} />
  <Composition id="BrooksLawPro" component={BrooksLawPro} durationInFrames={Math.round(DUR25 * FPS)} fps={FPS} width={1920} height={1080} />
  <Composition id="SpikeBrooksTest" component={SpikeBrooksTest} durationInFrames={360} fps={FPS} width={1920} height={1080} />
  <Composition id="SpikeViews" component={SpikeViews} durationInFrames={1} fps={FPS} width={1920} height={1080} />
  <Composition id="SpikeTurntable" component={SpikeTurntable} durationInFrames={180} fps={FPS} width={1920} height={1080} />
  <Composition id="SpikeSweepB" component={SpikeSweepB} durationInFrames={720} fps={FPS} width={960} height={540} />
  <Composition id="SpikeHeadZoom" component={SpikeHeadZoom} durationInFrames={1} fps={FPS} width={1920} height={1080} />
  <Composition id="SpikeOverlay" component={SpikeOverlay} durationInFrames={1} fps={FPS} width={1920} height={1020} />
  <Composition id="SpikeSweep" component={SpikeSweep} durationInFrames={720} fps={FPS} width={960} height={540} />
  <Composition id="ProSheet" component={ProCharacterSheet} durationInFrames={180} fps={FPS} width={1920} height={1080} />
  <Composition id="ProTurntable" component={ProTurntable} durationInFrames={180} fps={FPS} width={1920} height={1080} />
  <Composition id="CharacterSheet" component={CharacterSheet} durationInFrames={180} fps={FPS} width={1920} height={1080} />
  <Composition id="Turntable" component={Turntable} durationInFrames={180} fps={FPS} width={1920} height={1080} />
  </>
);
