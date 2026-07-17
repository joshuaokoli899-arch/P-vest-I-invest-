import { useEffect, useState } from "react";
import { animate, useInView } from "motion/react";
import { useRef } from "react";

export function AnimatedNumber({
  value,
  prefix = "",
  duration = 1.5,
}: {
  value: number;
  prefix?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, value, {
      duration,
      onUpdate(latest) {
        setN(Math.round(latest));
      },
    });
    return () => controls.stop();
  }, [inView, value, duration]);
  return (
    <span ref={ref}>
      {prefix}
      {n.toLocaleString("en-NG")}
    </span>
  );
}
