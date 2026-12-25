import React from 'react';
import {Composition, continueRender, delayRender, staticFile} from 'remotion';
import {Episode} from './Episode';
import script from './data/episodeScript.json';

const fonts: [string, string, string][] = [
  ['Oswald', 'oswald-latin-700-normal.woff2', '700'],
  ['Oswald', 'oswald-latin-400-normal.woff2', '400'],
  ['Oswald', 'oswald-latin-200-normal.woff2', '200'],
  ['Patrick Hand', 'patrick-hand-latin-400-normal.woff2', '400'],
  ['Lora', 'lora-latin-400-italic.woff2', '400'],
];

const useFonts = () => {
  const [h] = React.useState(() => delayRender('fonts'));
  React.useEffect(() => {
    Promise.all(
      fonts.map(([fam, file, w]) =>
        new FontFace(fam, `url(${staticFile('fonts/' + file)})`, {weight: w, style: file.includes('italic') ? 'italic' : 'normal'})
          .load()
          .then((f) => document.fonts.add(f))
      )
    )
      .catch(() => undefined)
      .then(() => continueRender(h));
  }, [h]);
};

const Wrapped: React.FC = () => {
  useFonts();
  return <Episode />;
};

export const Root: React.FC = () => (
  <Composition
    id="Episode"
    component={Wrapped}
    durationInFrames={(script as any).meta.totalFrames}
    fps={30}
    width={(script as any).meta.outputWidth || 1080}
    height={(script as any).meta.outputHeight || 1920}
  />
);
