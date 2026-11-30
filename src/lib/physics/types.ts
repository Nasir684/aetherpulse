export interface Vec2 {
  x: number;
  y: number;
}

export interface ForceConfig {
  gravityStrength: number;
  electrostaticStrength: number;
  damping: number;
  collisionRestitution: number;
  minDistance: number;
}
