import { useEffect, useRef } from 'react';

import { AsciiEngine } from '../../engine/AsciiEngine.ts';

import styles from './AsciiCanvas.module.css';

import markUrl from '../../assets/brand/qodeit-mark.svg?url';

export function AsciiCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (canvas === null) {
      return;
    }

    const context = canvas.getContext('2d');

    if (context === null) {
      return;
    }

    const engine = new AsciiEngine(context);

    engine.start();
    void engine.loadFormation(markUrl);

    return () => {
      engine.destroy();
    };
  }, []);

  return <canvas ref={canvasRef} className={styles.root} aria-hidden="true" />;
}
