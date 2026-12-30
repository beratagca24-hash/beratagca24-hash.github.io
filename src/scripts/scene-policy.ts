/** 3D'nin yüklenip yüklenmeyeceğine karar veren saf kural (docs/architecture.md 5.2). */

export interface Visit {
  reducedMotion: boolean;
  saveData: boolean;
  /** Bu ziyarette sahne açılamadı veya yavaş kaldı. */
  failed: boolean;
}

export const shouldLoad = ({ reducedMotion, saveData, failed }: Visit): boolean =>
  !reducedMotion && !saveData && !failed;
