// ============================================================================
// HOTFIX 7C, 11A-2, 11A-3 & 11A-4: 15-STADIUM LAYERED 2D PARALLAX DISPATCHER
//   - ALL 15 OF 15 STADIUMS (`#1 Alpine Morning` through `#15 Eternal 2027
//     Citadel`) now render exclusively through `src/game/StadiumParallaxEngine.ts`
//     across 5 explicit 2D parallax depth planes:
//       0.08x Sky & Horizon | 0.20x Smooth Bezier Mountain/Valley/Skyline + Mist
//       0.42x Authentic Human Winter Architecture | 0.72x Bleachers/Spectators/
//       Bunting/Lanterns/Railings | 1.00x Pitch & 3-Tier Foreground Snow
//   - ZERO geometric ice blocks, ZERO sharp flat triangles, ZERO cloned cabins,
//     ZERO heavy black outlines on distant scenery, ZERO `shadowBlur` loops.
// ============================================================================

import {StadiumThemeStyle, StadiumVisualSpec} from './LockerRoomStore';
import {
  createFallbackParallaxState,
  ParallaxFrameState,
  renderRealWorldAlpineMorning,
  renderRealWorldAuroraSummitObservatory,
  renderRealWorldCandyWonderland,
  renderRealWorldCozySunset,
  renderRealWorldCrystalPalaceGardens,
  renderRealWorldCyberNeon,
  renderRealWorldEternal2027Citadel,
  renderRealWorldFrostyDawn,
  renderRealWorldGlacierCavern,
  renderRealWorldGoldFloodlight,
  renderRealWorldGrandGala,
  renderRealWorldStarlightFjordHarbor,
  renderRealWorldStarlitMidnight,
  renderRealWorldToymakerClockworkPlaza,
  renderRealWorldTwilightAurora,
} from './src/game/StadiumParallaxEngine';

export interface StadiumSceneryRenderParams {
  stadium: StadiumVisualSpec;
  stadiumId?: string;
  viewW: number;
  viewH: number;
  pitchTopY: number;
  camX: number;
  time: number;
  /** Hotfix 11A-2..11A-4: 5-Plane 2D Parallax state driven by aim drag, ball flight & menu breathing. */
  parallax?: ParallaxFrameState;
  /** Default Alpine Morning tournament atmosphere blends (Stages 2–5). */
  crispWinterBlend?: number;
  twilightAuroraBlend?: number;
  finalArenaBlend?: number;
  /** Session 3 Chapter 5 & Season 16 Citadel: minutes remaining until 12:00 (5..0). */
  clockMinutesToMidnight?: number;
}

// ============================================================================
// PUBLIC DISPATCHER — Renders Layered 2D Parallax Scenery for All 15 Stadiums
// ============================================================================

export function renderStadiumScenery(
  ctx: CanvasRenderingContext2D,
  params: StadiumSceneryRenderParams,
): void {
  const style: StadiumThemeStyle = params.stadium.style;
  const resolvedParallax =
    params.parallax ?? createFallbackParallaxState(params.camX);
  const realWorldCtx = {
    viewW: params.viewW,
    viewH: params.viewH,
    pitchTopY: params.pitchTopY,
    time: params.time,
    parallax: resolvedParallax,
    crispWinterBlend: params.crispWinterBlend,
    twilightAuroraBlend: params.twilightAuroraBlend,
    finalArenaBlend: params.finalArenaBlend,
    clockMinutesToMidnight: params.clockMinutesToMidnight,
  };

  ctx.save();
  switch (style) {
    case 'FROSTY_CRISP_DAWN':
      renderRealWorldFrostyDawn(ctx, realWorldCtx);
      break;
    case 'COZY_SUNSET_PEAKS':
      renderRealWorldCozySunset(ctx, realWorldCtx);
      break;
    case 'TWILIGHT_NORTHERN_AURORA':
      renderRealWorldTwilightAurora(ctx, realWorldCtx);
      break;
    case 'STARLIT_MIDNIGHT_SNOW':
      renderRealWorldStarlitMidnight(ctx, realWorldCtx);
      break;
    case 'CANDY_CANE_WONDERLAND':
      renderRealWorldCandyWonderland(ctx, realWorldCtx);
      break;
    case 'GLACIER_ICE_CAVERN':
      renderRealWorldGlacierCavern(ctx, realWorldCtx);
      break;
    case 'GOLD_FLOODLIGHT_NIGHT_2027':
      renderRealWorldGoldFloodlight(ctx, realWorldCtx);
      break;
    case 'CYBER_WINTER_NEON_ARENA':
      renderRealWorldCyberNeon(ctx, realWorldCtx);
      break;
    case 'GRAND_CHAMPIONSHIP_GALA':
      renderRealWorldGrandGala(ctx, realWorldCtx);
      break;
    case 'SNOWMAN_VILLAGE_SQUARE':
      renderRealWorldStarlightFjordHarbor(ctx, realWorldCtx);
      break;
    case 'TOYMAKER_CLOCKWORK_FACTORY':
      renderRealWorldToymakerClockworkPlaza(ctx, realWorldCtx);
      break;
    case 'FROZEN_HARBOR_LIGHTHOUSE':
      renderRealWorldCrystalPalaceGardens(ctx, realWorldCtx);
      break;
    case 'STARLIGHT_OBSERVATORY_PEAK':
      renderRealWorldAuroraSummitObservatory(ctx, realWorldCtx);
      break;
    case 'ETERNAL_2027_CITADEL':
      renderRealWorldEternal2027Citadel(ctx, realWorldCtx);
      break;
    case 'ALPINE_MORNING':
    default:
      renderRealWorldAlpineMorning(ctx, realWorldCtx);
      break;
  }
  ctx.restore();
}
