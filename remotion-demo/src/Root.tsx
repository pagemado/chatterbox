import React from "react";
import { Composition } from "remotion";
import { Title } from "./Title";

// Vídeo vertical 1080x1920, 30 fps, 5 segundos (150 frames).
export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="AnimatedTitle"
      component={Title}
      durationInFrames={150}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{
        title: "Hola Remotion",
        subtitle: "Vídeo de prueba · 1080×1920",
      }}
    />
  );
};
