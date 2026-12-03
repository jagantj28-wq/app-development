export default function AmbientBackground({ studioBg = 'midnight-cobalt' }) {
  return (
    <div className="studio-ambient" data-studio-bg={studioBg} aria-hidden="true">
      <div className="studio-ambient__orb studio-ambient__orb--one" />
      <div className="studio-ambient__orb studio-ambient__orb--two" />
      <div className="studio-ambient__orb studio-ambient__orb--three" />
      <div className="studio-ambient__grid" />
    </div>
  );
}
