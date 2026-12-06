import { mountHistoryStudio } from './ui/app';
import {
  SHOWCASE_SCENES,
  WARSAW_AIRLIFT_1944_SCENE,
  ZIMMERMANN_TELEGRAM_SCENE,
} from './scenes/index';

if (typeof document !== 'undefined') {
  const root = document.getElementById('app');
  if (root) {
    mountHistoryStudio(root, ZIMMERMANN_TELEGRAM_SCENE);
  }
}

export {
  SHOWCASE_SCENES,
  WARSAW_AIRLIFT_1944_SCENE,
  ZIMMERMANN_TELEGRAM_SCENE,
  mountHistoryStudio,
};
