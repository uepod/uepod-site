import { useLayoutEffect, useRef, useState } from "react";

export default function FadeImage({
  className = "",
  onLoad,
  alt = "",
  ...props
}) {
  const ref = useRef(null);
  const [phase, setPhase] = useState("static");

  useLayoutEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setPhase("static");
      return;
    }
    setPhase("pending");
  }, [props.src]);

  const phaseClass =
    phase === "pending" ? " is-pending" : phase === "ready" ? " is-ready" : "";

  return (
    <img
      {...props}
      ref={ref}
      alt={alt}
      decoding={props.decoding || "async"}
      className={`${className} fade-image${phaseClass}`.trim()}
      onLoad={(event) => {
        setPhase((current) => (current === "pending" ? "ready" : current));
        if (onLoad) onLoad(event);
      }}
    />
  );
}
