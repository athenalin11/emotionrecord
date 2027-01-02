// Web-only: plays back a recorded webcam clip stored as a data URL.
export default function VideoPreview({ uri }) {
  if (!uri || !uri.startsWith("data:")) return null;
  return (
    <video
      src={uri}
      controls
      playsInline
      muted
      style={{ width: "100%", maxHeight: 220, borderRadius: 12, marginTop: 8, background: "#CFC8BD" }}
    />
  );
}
