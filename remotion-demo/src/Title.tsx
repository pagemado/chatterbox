import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

type TitleProps = {
  title: string;
  subtitle: string;
};

export const Title: React.FC<TitleProps> = ({ title, subtitle }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Entrada del título: muelle (spring) para escala + desplazamiento vertical.
  const enter = spring({
    frame,
    fps,
    config: { damping: 200, mass: 0.8 },
    durationInFrames: 30,
  });
  const titleY = interpolate(enter, [0, 1], [80, 0]);
  const titleScale = interpolate(enter, [0, 1], [0.92, 1]);
  const titleOpacity = interpolate(frame, [0, 18], [0, 1], {
    extrapolateRight: "clamp",
  });

  // Subtítulo: aparece un poco después.
  const subEnter = spring({
    frame: frame - 14,
    fps,
    config: { damping: 200 },
    durationInFrames: 28,
  });
  const subY = interpolate(subEnter, [0, 1], [40, 0]);
  const subOpacity = interpolate(frame - 14, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Línea de acento que crece bajo el título.
  const lineWidth = interpolate(spring({ frame: frame - 10, fps, durationInFrames: 30 }), [0, 1], [0, 340]);

  // Fondo con un leve movimiento del gradiente para que no quede estático.
  const bgShift = interpolate(frame, [0, 150], [0, 30]);

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% ${30 + bgShift}%, #2b2f8a 0%, #141627 55%, #0a0b14 100%)`,
        justifyContent: "center",
        alignItems: "center",
        fontFamily:
          "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          padding: "0 90px",
        }}
      >
        <div
          style={{
            opacity: titleOpacity,
            transform: `translateY(${titleY}px) scale(${titleScale})`,
            color: "white",
            fontSize: 130,
            fontWeight: 800,
            lineHeight: 1.05,
            letterSpacing: -2,
            textShadow: "0 20px 60px rgba(0,0,0,0.45)",
          }}
        >
          {title}
        </div>

        <div
          style={{
            width: lineWidth,
            height: 10,
            borderRadius: 999,
            marginTop: 44,
            background: "linear-gradient(90deg, #8b5cf6, #22d3ee)",
          }}
        />

        <div
          style={{
            opacity: subOpacity,
            transform: `translateY(${subY}px)`,
            color: "rgba(255,255,255,0.82)",
            fontSize: 48,
            fontWeight: 500,
            marginTop: 44,
          }}
        >
          {subtitle}
        </div>
      </div>
    </AbsoluteFill>
  );
};
