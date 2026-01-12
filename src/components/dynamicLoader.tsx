// components/FullscreenLoader.tsx
import { DotLoader } from "react-spinners";
import { CSSProperties } from "react";

const override: CSSProperties = {
  display: "block",
  margin: "0 auto",
};

interface FullscreenLoaderProps {
  loading: boolean;
  color?: string;
  size?: number;
  backgroundColor?: string;
}

export default function FullscreenLoader({
  loading,
  size = 75,
  backgroundColor = "rgba(255, 255, 255, 0.9)",
}: FullscreenLoaderProps) {
  if (!loading) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        backgroundColor,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 9999,
        backdropFilter: "blur(2px)",
      }}
    >
      <DotLoader
        color={"#175C52"}
        loading={loading}
        cssOverride={override}
        size={size}
        aria-label="Loading Spinner"
      />
    </div>
  );
}