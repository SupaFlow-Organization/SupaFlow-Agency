import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { MotionConfig } from 'framer-motion';
import { StaticRouter } from 'react-router-dom';
import { AppRoutes } from './AppRoutes';
import { SEO_ROUTES } from './data/seoRoutes';

export { SEO_ROUTES };

/** Renders a route into static HTML for build-time prerendering. */
export function renderRoute(url: string): string {
  return renderToString(
    createElement(
      MotionConfig,
      { reducedMotion: 'user' },
      createElement(StaticRouter, { location: url }, createElement(AppRoutes))
    )
  );
}
