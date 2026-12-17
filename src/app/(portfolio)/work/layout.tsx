import "../editorial.css";

// Case studies read as part of the same writing as /decisions and /notes.
export default function WorkLayout({
  children,
}: {
  readonly children: React.ReactNode;
}) {
  return <div className="editorial-root">{children}</div>;
}
