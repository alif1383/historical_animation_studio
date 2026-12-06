import { ZIMMERMANN_TELEGRAM_SCENE } from './zimmermannTelegram';
import { WARSAW_AIRLIFT_1944_SCENE } from './warsawAirlift1944';
import type { SceneDefinition } from '../engine/schema';

export { ZIMMERMANN_TELEGRAM_SCENE, WARSAW_AIRLIFT_1944_SCENE };

export const SHOWCASE_SCENES: readonly SceneDefinition[] = [
  ZIMMERMANN_TELEGRAM_SCENE,
  WARSAW_AIRLIFT_1944_SCENE,
];
