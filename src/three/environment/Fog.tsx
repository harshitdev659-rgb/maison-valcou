export function Fog() {
  return (
    <>
      <color attach="background" args={['#2A0D12']} />
      <fog attach="fog" args={['#2A0D12', 12, 42]} />
    </>
  );
}
