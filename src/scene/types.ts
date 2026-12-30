export type PartId = 'glass' | 'frame' | 'chip' | 'board' | 'heatsink' | 'base';
export type QualityTier = 'low' | 'medium' | 'high';

export interface SceneOptions {
  /** Her bağlama yeni bir canvas ister, `dispose` WebGL bağlamını kapatır. */
  canvas: HTMLCanvasElement;
  /** Kamera durağının bölüm kimliği -> bölüm öğesi. */
  sections: ReadonlyMap<string, HTMLElement>;
  /**
   * Parçaların etiketleri. Sahne, ayrık durumda her etiketi `transform` ile parçasının sağ
   * kenarına taşır, kapanırken `opacity` ile gizler. `--leader`, yazıların aynı
   * hizada başlaması için gereken çizgi uzunluğudur. Koordinatlar canvas'ın sol üstüne göredir.
   */
  labels?: ReadonlyMap<PartId, HTMLElement>;
  initialTier: QualityTier;
  /** `false` ise kademe sabit kalır (ölçüm ve test için). */
  adaptive?: boolean;
  /** Yükleme iptali. */
  signal: AbortSignal;
  onFatal(reason: 'context-lost' | 'too-slow'): void;
}

export interface SceneStats {
  /** Bağlandığından beri çizilen kare. */
  frames: number;
  tier: QualityTier;
  /** Son karelerin ortanca süresi (ms); henüz ölçüm yoksa `undefined`. */
  frameTime: number | undefined;
  drawCalls: number;
  triangles: number;
  geometries: number;
  textures: number;
}

export interface SceneHandle {
  setPaused(paused: boolean): void;
  stats(): SceneStats;
  /** Bütün kaynakları bırakır, tekrar çağrılabilir. */
  dispose(): void;
}
