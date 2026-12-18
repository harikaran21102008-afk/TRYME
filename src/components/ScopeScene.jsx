import { useEffect, useRef } from 'react';
import { ScenePoster } from './ScenePoster';

export function ScopeScene({ phase }) {
  const frame = useRef(null);
  const engine = useRef(null);
  const latest = useRef(phase);
  useEffect(() => {
    latest.current = phase;
    engine.current?.select(phase);
  }, [phase]);

  useEffect(() => {
    const node = frame.current;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false,
      loading = false,
      failed = false,
      disposed = false;
    const teardown = () => {
      engine.current?.dispose();
      engine.current = null;
      node.classList.remove('ready');
    };
    const fallback = () => {
      failed = true;
      teardown();
    };
    async function update() {
      if (disposed || failed) return;
      if (motion.matches) return teardown();
      if (engine.current)
        return engine.current.pause(!visible || document.hidden);
      if (
        loading ||
        !visible ||
        document.hidden ||
        navigator.connection?.saveData
      )
        return;
      loading = true;
      try {
        const { createScene } = await import('../scene/scopeScene');
        if (disposed || !visible || motion.matches || document.hidden) return;
        engine.current = createScene(node, latest.current, fallback);
      } catch {
        fallback();
      } finally {
        loading = false;
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(node);
    motion.addEventListener('change', update);
    document.addEventListener('visibilitychange', update);
    return () => {
      disposed = true;
      observer.disconnect();
      motion.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', update);
      teardown();
    };
  }, []);
  return (
    <div className="scope-scene" ref={frame} aria-hidden="true">
      <ScenePoster />
    </div>
  );
}
