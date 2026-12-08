export function Fog() {
  return (
    <>
      <color attach="background" args={['#07070A']} />
      {/* Match fog color to background so the floor fades gently with zero hard horizon line */}
      <fog attach="fog" args={['#07070A', 12, 38]} />
    </>
  );
}
