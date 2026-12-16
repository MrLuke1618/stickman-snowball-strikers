// ============================================================================
// HOTFIX 11A-4 COMPATIBILITY BARREL: ALL 15 OF 15 STADIUMS NOW RUN EXCLUSIVELY
// THROUGH `src/game/StadiumParallaxEngine.ts` (5-PLANE 2D PARALLAX ENGINE)
// ============================================================================
// Legacy flat/primitive stadium renderers for #11–#15 have been removed.
// Re-exports thin adapters forwarding directly to `StadiumParallaxEngine`.

import {
  createFallbackParallaxState,
  renderRealWorldAuroraSummitObservatory,
  renderRealWorldCrystalPalaceGardens,
  renderRealWorldEternal2027Citadel,
  renderRealWorldStarlightFjordHarbor,
  renderRealWorldToymakerClockworkPlaza,
} from './src/game/StadiumParallaxEngine';
import type {StadiumSceneryRenderParams} from './StadiumSceneryRenderer';

function toParallaxCtx(p: StadiumSceneryRenderParams) {
  return {
    viewW: p.viewW,
    viewH: p.viewH,
    pitchTopY: p.pitchTopY,
    time: p.time,
    parallax: p.parallax ?? createFallbackParallaxState(p.camX),
    crispWinterBlend: p.crispWinterBlend,
    twilightAuroraBlend: p.twilightAuroraBlend,
    finalArenaBlend: p.finalArenaBlend,
    clockMinutesToMidnight: p.clockMinutesToMidnight,
  };
}

export function renderStarlightFjordHarbor(
  ctx: CanvasRenderingContext2D,
  p: StadiumSceneryRenderParams,
): void {
  renderRealWorldStarlightFjordHarbor(ctx, toParallaxCtx(p));
}

export function renderToymakerClockworkPlaza(
  ctx: CanvasRenderingContext2D,
  p: StadiumSceneryRenderParams,
): void {
  renderRealWorldToymakerClockworkPlaza(ctx, toParallaxCtx(p));
}

export function renderCrystalPalaceGardens(
  ctx: CanvasRenderingContext2D,
  p: StadiumSceneryRenderParams,
): void {
  renderRealWorldCrystalPalaceGardens(ctx, toParallaxCtx(p));
}

export function renderAuroraSummitObservatory(
  ctx: CanvasRenderingContext2D,
  p: StadiumSceneryRenderParams,
): void {
  renderRealWorldAuroraSummitObservatory(ctx, toParallaxCtx(p));
}

export function renderEternal2027Citadel(
  ctx: CanvasRenderingContext2D,
  p: StadiumSceneryRenderParams,
): void {
  renderRealWorldEternal2027Citadel(ctx, toParallaxCtx(p));
}
