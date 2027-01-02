// Web-only webcam recorder (getUserMedia + MediaRecorder).
// Mirrors the mobile flow: preview -> press record -> 1-second clip -> callback.
import { useEffect, useRef, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { colors } from "./theme";

const CLIP_MS = 1000;

const pickMimeType = () => {
  if (typeof MediaRecorder === "undefined") return undefined;
  const candidates = ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm", "video/mp4"];
  return candidates.find((t) => MediaRecorder.isTypeSupported(t));
};

const blobToDataUrl = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });

export default function WebCamera({ accentColor = colors.primary, onRecorded, onSkip }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [status, setStatus] = useState("starting"); // starting | ready | recording | error
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const start = async () => {
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
        setError("This browser does not support webcam recording.");
        setStatus("error");
        return;
      }
      try {
        let stream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: true });
        } catch (e) {
          // Microphone denied / missing: try video only
          stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
        }
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play?.().catch(() => {});
        }
        setStatus("ready");
      } catch (e) {
        setError("Camera access was blocked or no camera was found.");
        setStatus("error");
      }
    };

    start();
    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const record = () => {
    if (status !== "ready" || !streamRef.current) return;
    setStatus("recording");

    const mimeType = pickMimeType();
    const chunks = [];
    const recorder = new MediaRecorder(streamRef.current, {
      ...(mimeType ? { mimeType } : {}),
      videoBitsPerSecond: 400000, // keep the 1-second clip small enough for localStorage
    });

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };
    recorder.onstop = async () => {
      try {
        const blob = new Blob(chunks, { type: recorder.mimeType || "video/webm" });
        const dataUrl = await blobToDataUrl(blob);
        onRecorded?.(dataUrl);
      } catch (e) {
        setError("Recording failed. You can skip this step.");
        setStatus("error");
      }
    };

    recorder.start();
    setTimeout(() => {
      if (recorder.state !== "inactive") recorder.stop();
    }, CLIP_MS);
  };

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Record a 1-second video</Text>
      <Text style={styles.subtitle}>
        {status === "error" ? error : "Your webcam clip stays in this browser only."}
      </Text>

      {status !== "error" && (
        <View style={[styles.frame, status === "recording" && { borderColor: colors.danger }]}>
          <video
            ref={videoRef}
            muted
            playsInline
            autoPlay
            style={{ width: "100%", height: "100%", objectFit: "cover", transform: "scaleX(-1)", background: "#CFC8BD" }}
          />
          {status === "starting" && <Text style={styles.overlay}>Starting camera...</Text>}
          {status === "recording" && <Text style={[styles.overlay, { color: colors.danger }]}>● Recording...</Text>}
        </View>
      )}

      {status !== "error" && (
        <TouchableOpacity
          style={[styles.recordBtn, { backgroundColor: accentColor }, status !== "ready" && { opacity: 0.5 }]}
          onPress={record}
          disabled={status !== "ready"}
        >
          <Text style={styles.recordBtnText}>{status === "recording" ? "Recording..." : "Start recording"}</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity style={styles.skipBtn} onPress={onSkip}>
        <Text style={styles.skipText}>{status === "error" ? "Continue without video →" : "Skip recording"}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: "100%", maxWidth: 560, alignSelf: "center", alignItems: "center", padding: 20 },
  title: { fontSize: 22, fontWeight: "300", letterSpacing: 1, color: colors.text },
  subtitle: { fontSize: 13, color: colors.textSoft, marginTop: 6, marginBottom: 16, textAlign: "center" },
  frame: {
    width: "100%",
    aspectRatio: 4 / 3,
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 3,
    borderColor: colors.border,
    backgroundColor: colors.chip,
    justifyContent: "center",
    alignItems: "center",
  },
  overlay: {
    position: "absolute",
    top: 12,
    alignSelf: "center",
    backgroundColor: "rgba(250,248,244,0.85)",
    color: colors.textSoft,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 10,
    fontSize: 13,
    fontWeight: "600",
  },
  recordBtn: { marginTop: 16, borderRadius: 16, paddingVertical: 14, paddingHorizontal: 32, alignItems: "center" },
  recordBtnText: { color: "#fff", fontSize: 16, fontWeight: "500", letterSpacing: 0.5 },
  skipBtn: { marginTop: 12, padding: 10 },
  skipText: { color: colors.textSoft, fontSize: 14 },
});
