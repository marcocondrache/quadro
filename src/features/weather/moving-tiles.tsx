interface MovingTilesProps {
  image: string;
  /** Width and height of one tile, in pixels. */
  tile: [number, number];
  direction: "left" | "down";
  /** How long it takes to move by one tile. */
  seconds: number;
  opacity: number;
}

/** Fills its parent with a seamless texture that moves forever, without repainting it. */
export function MovingTiles({ image, tile, direction, seconds, opacity }: MovingTilesProps) {
  const [width, height] = tile;
  const movesLeft = direction === "left";
  const style = {
    // The extra tile comes into view while the layer moves.
    right: movesLeft ? -width : 0,
    top: movesLeft ? 0 : -height,
    "--tile-width": `${width}px`,
    "--tile-height": `${height}px`,
    backgroundImage: `url("${image}")`,
    backgroundSize: `${width}px ${height}px`,
    animationDuration: `${seconds}s`,
    opacity,
  };

  return (
    <div
      className={`absolute bottom-0 left-0 motion-reduce:animate-none ${movesLeft ? "animate-tile-left" : "animate-tile-down"}`}
      style={style}
    />
  );
}
