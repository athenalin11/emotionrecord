import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Platform } from "react-native";
import Alert from "../utils/alert";
import { useRouter } from "expo-router";
import { useState, useEffect } from "react";
import * as Location from "expo-location";
import { insertSentimentRecord, insertVlogRecord, insertGpsRecord } from "../utils/database";
import { colors, getMood } from "../utils/theme";
import WebCamera from "../utils/WebCamera";

// 延遲導入 Camera 以避免初始化錯誤
let Camera = null;
let useCameraPermissions = null;
try {
  const CameraModule = require("expo-camera");
  Camera = CameraModule.CameraView;
  useCameraPermissions = CameraModule.useCameraPermissions;
} catch (error) {
  console.log("Camera module not available:", error);
}

export default function RecordScreen() {
  const router = useRouter();
  
  // 情緒問卷狀態 (PAD model: Pleasure-Arousal-Dominance)
  const [valence, setValence] = useState(5); // 1-9: 不愉快 -> 愉快
  const [arousal, setArousal] = useState(5); // 1-9: 平靜 -> 興奮
  const [dominance, setDominance] = useState(5); // 1-9: 被控制 -> 主導
  const [notes, setNotes] = useState("");

  // 相機狀態
  const [cameraPermission, requestCameraPermission] = useCameraPermissions ? useCameraPermissions() : [null, () => {}];
  const [isRecording, setIsRecording] = useState(false);
  const [recordedVideo, setRecordedVideo] = useState(null);
  const [cameraRef, setCameraRef] = useState(null);

  // GPS 狀態
  const [location, setLocation] = useState(null);
  const [locationPermission, setLocationPermission] = useState(false);

  // 當前步驟
  const [step, setStep] = useState(1); // 1: 問卷, 2: 錄影, 3: 確認

  // Mood family derived from the current scores (drives the accent colors)
  const mood = getMood(valence, arousal);

  useEffect(() => {
    requestLocationPermission();
  }, []);

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      setLocationPermission(status === 'granted');
      
      if (status === 'granted') {
        // 權限授予後立即取得位置
        await getCurrentLocation();
      } else {
        Alert.alert('Permission needed', 'Please allow the app to access your location');
      }
    } catch (error) {
      console.error('❌ Error requesting location permission:', error);
    }
  };

  const getCurrentLocation = async () => {
    try {
      console.log('🔍 正在取得位置...');
      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
        timeInterval: 5000,
        distanceInterval: 0,
      });
      setLocation(loc);
      console.log('✅ Location obtained:', {
        lat: loc.coords.latitude,
        lng: loc.coords.longitude,
        accuracy: loc.coords.accuracy
      });
    } catch (error) {
      console.error('❌ Error getting location:', error);
      
      // 如果高精度失敗，嘗試使用較低精度
      try {
        console.log('🔍 嘗試使用平衡模式取得位置...');
        const loc = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        setLocation(loc);
        console.log('✅ Location obtained (balanced):', {
          lat: loc.coords.latitude,
          lng: loc.coords.longitude
        });
      } catch (error2) {
        console.error('❌ Error getting location (balanced):', error2);
        Alert.alert('Error', 'Unable to get your location\nPlease make sure location services are enabled');
      }
    }
  };

  const startRecording = async () => {
    if (!cameraRef || isRecording) {
      console.log('⚠️ Camera not ready or already recording');
      return;
    }
    
    setIsRecording(true);
    try {
      console.log('🎥 開始錄影...');
      
      // 使用 Promise 來控制錄影時間
      const recordingPromise = cameraRef.recordAsync({
        maxDuration: 1, // 最多錄 1 秒
        quality: '720p',
        mute: false,
      });
      
      // 等待錄影完成（最多 1 秒）
      const video = await recordingPromise;
      
      if (video && video.uri) {
        setRecordedVideo(video.uri);
        console.log('✅ Video recorded successfully:', video.uri);
        
        // 錄影完成後自動進入下一步
        setTimeout(() => setStep(3), 500);
      } else {
        throw new Error('Video URI is null');
      }
      
      setIsRecording(false);
    } catch (error) {
      console.error('❌ Error recording video:', error);
      console.error('錯誤詳情:', error.message);
      setIsRecording(false);
      
      // 如果錄影失敗，詢問是否跳過
      Alert.alert(
        'Recording failed',
        `Could not record video: ${error.message}\n\nSkip this step?`,
        [
          { 
            text: 'Retry', 
            style: 'cancel',
            onPress: () => console.log('User chose to retry')
          },
          { 
            text: 'Skip', 
            onPress: () => {
              console.log('⏭️ 用戶選擇跳過錄影');
              setRecordedVideo(`mock://skipped_${Date.now()}.mp4`);
              setStep(3);
            }
          }
        ]
      );
    }
  };

  const saveAllData = async () => {
    try {
      // 儲存情緒問卷
      const sentimentId = insertSentimentRecord(valence, arousal, dominance, notes);
      
      // 儲存 vlog
      let vlogId = null;
      if (recordedVideo) {
        vlogId = insertVlogRecord(recordedVideo, 1);
      }
      
      // 儲存 GPS
      let gpsId = null;
      if (location) {
        gpsId = insertGpsRecord(
          location.coords.latitude,
          location.coords.longitude,
          location.coords.accuracy
        );
      }

      Alert.alert(
        '✅ Entry saved!',
        `Saved:\n• Mood survey #${sentimentId}\n• Video record #${vlogId}\n• GPS location #${gpsId}`,
        [
          {
            text: 'OK',
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error) {
      console.error('❌ Error saving data:', error);
      Alert.alert('Error', 'Failed to save');
    }
  };

  // 步驟 1: 情緒問卷
  if (step === 1) {
    return (
      <ScrollView style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.title}>Mood Survey</Text>
          <Text style={styles.subtitle}>Pick the option that best matches how you feel right now (1-9)</Text>

          {/* Live mood preview */}
          <View style={[styles.moodPreview, { backgroundColor: mood.soft, borderColor: mood.color }]}>
            <Text style={[styles.moodPreviewText, { color: mood.color }]}>
              {mood.emoji}  {mood.label}
            </Text>
          </View>

          {/* Valence: 愉悅度 */}
          <View style={styles.questionContainer}>
            <Text style={styles.questionLabel}>😊 Valence</Text>
            <View style={styles.scaleContainer}>
              <Text style={styles.scaleLabel}>Unpleasant</Text>
              <View style={styles.scaleButtons}>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                  <TouchableOpacity
                    key={num}
                    style={[styles.scaleButton, valence === num && [styles.scaleButtonActive, { backgroundColor: mood.color }]]}
                    onPress={() => setValence(num)}
                  >
                    <Text style={[styles.scaleButtonText, valence === num && styles.scaleButtonTextActive]}>
                      {num}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Text style={styles.scaleLabel}>Pleasant</Text>
            </View>
          </View>

          {/* Arousal: 激動度 */}
          <View style={styles.questionContainer}>
            <Text style={styles.questionLabel}>⚡ Arousal</Text>
            <View style={styles.scaleContainer}>
              <Text style={styles.scaleLabel}>Calm</Text>
              <View style={styles.scaleButtons}>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                  <TouchableOpacity
                    key={num}
                    style={[styles.scaleButton, arousal === num && [styles.scaleButtonActive, { backgroundColor: mood.color }]]}
                    onPress={() => setArousal(num)}
                  >
                    <Text style={[styles.scaleButtonText, arousal === num && styles.scaleButtonTextActive]}>
                      {num}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Text style={styles.scaleLabel}>Excited</Text>
            </View>
          </View>

          {/* Dominance: 主導度 */}
          <View style={styles.questionContainer}>
            <Text style={styles.questionLabel}>💪 Dominance</Text>
            <View style={styles.scaleContainer}>
              <Text style={styles.scaleLabel}>Controlled</Text>
              <View style={styles.scaleButtons}>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                  <TouchableOpacity
                    key={num}
                    style={[styles.scaleButton, dominance === num && [styles.scaleButtonActive, { backgroundColor: mood.color }]]}
                    onPress={() => setDominance(num)}
                  >
                    <Text style={[styles.scaleButtonText, dominance === num && styles.scaleButtonTextActive]}>
                      {num}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Text style={styles.scaleLabel}>In control</Text>
            </View>
          </View>

          {/* 備註 */}
          <View style={styles.questionContainer}>
            <Text style={styles.questionLabel}>📋 Notes (optional)</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Describe how you're feeling..."
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={3}
            />
          </View>

          <TouchableOpacity 
            style={[styles.nextButton, { backgroundColor: mood.color }]} 
            onPress={async () => {
              // 進入錄影步驟前，重新確認位置
              if (!location) {
                Alert.alert('Notice', 'Getting your location...');
                await getCurrentLocation();
              }
              setStep(2);
            }}
          >
            <Text style={styles.nextButtonText}>Next: Record video →</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  // 步驟 2: 錄影
  if (step === 2) {
    // Web: record with the browser webcam (MediaRecorder)
    if (Platform.OS === 'web') {
      return (
        <ScrollView style={styles.container} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}>
          <WebCamera
            accentColor={mood.color}
            onRecorded={(dataUrl) => {
              setRecordedVideo(dataUrl);
              setStep(3);
            }}
            onSkip={() => {
              setRecordedVideo(`mock://skipped_${Date.now()}.mp4`);
              setStep(3);
            }}
          />
        </ScrollView>
      );
    }

    // 檢查相機模組是否可用
    if (!Camera || !useCameraPermissions) {
      return (
        <View style={styles.centerContainer}>
          <Text style={styles.permissionText}>
            ⚠️ Camera module unavailable
          </Text>
          <Text style={styles.subtitle}>
            This can happen in the Expo Go environment
          </Text>
          <TouchableOpacity 
            style={styles.nextButton} 
            onPress={() => {
              console.log('⏭️ 跳過相機，使用模擬影片路徑');
              setRecordedVideo(`mock://video_${Date.now()}.mp4`);
              setStep(3);
            }}
          >
            <Text style={styles.nextButtonText}>Skip recording, continue →</Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (!cameraPermission) {
      return (
        <View style={styles.centerContainer}>
          <Text style={styles.permissionText}>Loading camera permission...</Text>
        </View>
      );
    }

    if (!cameraPermission.granted) {
      return (
        <View style={styles.centerContainer}>
          <Text style={styles.permissionText}>📷 Camera permission needed</Text>
          <Text style={styles.subtitle}>Allow the app to use the camera to record a 1-second video</Text>
          <TouchableOpacity 
            style={styles.permissionButton} 
            onPress={async () => {
              console.log('🔐 請求相機權限...');
              const result = await requestCameraPermission();
              console.log('權限結果:', result);
            }}
          >
            <Text style={styles.permissionButtonText}>Grant camera permission</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.cancelButton} 
            onPress={() => {
              setRecordedVideo(`mock://no_permission_${Date.now()}.mp4`);
              setStep(3);
            }}
          >
            <Text style={styles.cancelButtonText}>Skip recording</Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (recordedVideo) {
      return (
        <View style={styles.container}>
          <View style={styles.content}>
            <Text style={styles.title}>✅ Video recorded</Text>
            <Text style={styles.subtitle}>1-second video saved</Text>
            
            <TouchableOpacity 
              style={styles.nextButton} 
              onPress={() => setStep(3)}
            >
              <Text style={styles.nextButtonText}>Next: Review and save →</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.retakeButton} 
              onPress={() => setRecordedVideo(null)}
            >
              <Text style={styles.retakeButtonText}>Retake</Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    }

    return (
      <View style={styles.cameraContainer}>
        {Camera ? (
          <Camera 
            style={styles.camera}
            ref={(ref) => setCameraRef(ref)}
            mode="video"
            facing="back"
          >
            <View style={styles.cameraOverlay}>
              <Text style={styles.cameraTitle}>🎥 Record a 1-second video</Text>
              <Text style={styles.cameraSubtitle}>Press the button to start recording</Text>
              
              <TouchableOpacity
                style={[styles.recordButton, isRecording && styles.recordButtonActive]}
                onPress={startRecording}
                disabled={isRecording}
              >
                <View style={styles.recordButtonInner} />
              </TouchableOpacity>

              {isRecording && (
                <Text style={styles.recordingText}>● Recording...</Text>
              )}
            </View>
          </Camera>
        ) : (
          <View style={styles.cameraContainer}>
            <View style={styles.cameraOverlay}>
              <Text style={styles.cameraTitle}>⚠️ Camera unavailable</Text>
              <Text style={styles.cameraSubtitle}>The camera may not work in Expo Go</Text>
              <TouchableOpacity 
                style={styles.nextButton} 
                onPress={() => {
                  setRecordedVideo('mock://video.mp4');
                  setStep(3);
                }}
              >
                <Text style={styles.nextButtonText}>Skip recording →</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    );
  }

  // 步驟 3: 確認
  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Review Entry</Text>
        
        <View style={[styles.summaryCard, { backgroundColor: mood.soft, borderLeftColor: mood.color, borderLeftWidth: 6 }]}>
          <Text style={[styles.summaryTitle, { color: mood.color }]}>{mood.emoji}  {mood.label}</Text>
          <Text style={styles.summaryText}>Valence: {valence}/9</Text>
          <Text style={styles.summaryText}>Arousal: {arousal}/9</Text>
          <Text style={styles.summaryText}>Dominance: {dominance}/9</Text>
          {notes && <Text style={styles.summaryText}>Notes: {notes}</Text>}
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>🎥 Video Record</Text>
          <Text style={styles.summaryText}>
            {recordedVideo ? '✅ 1-second video recorded' : '❌ Not recorded'}
          </Text>
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>📍 GPS Location</Text>
          {location ? (
            <>
              <Text style={styles.summaryText}>
                ✅ Latitude: {location.coords.latitude.toFixed(6)}
              </Text>
              <Text style={styles.summaryText}>
                ✅ Longitude: {location.coords.longitude.toFixed(6)}
              </Text>
              <Text style={styles.summaryText}>
                Accuracy: ±{location.coords.accuracy?.toFixed(1)}m
              </Text>
            </>
          ) : (
            <>
              <Text style={styles.summaryText}>❌ Location unavailable</Text>
              <TouchableOpacity 
                style={styles.retryLocationButton}
                onPress={getCurrentLocation}
              >
                <Text style={styles.retryLocationButtonText}>🔄 Retry location</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        <TouchableOpacity 
          style={[styles.saveButton, { backgroundColor: mood.color }, !location && styles.saveButtonDisabled]} 
          onPress={saveAllData}
          disabled={!location}
        >
          <Text style={styles.saveButtonText}>
            {location ? '💾 Save all data' : '⏳ Waiting for location...'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.cancelButton} onPress={() => router.back()}>
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: colors.bg,
  },
  content: {
    padding: 20,
    maxWidth: 720,
    width: "100%",
    alignSelf: "center",
  },
  title: {
    fontSize: 26,
    fontWeight: "300",
    letterSpacing: 1,
    marginBottom: 8,
    color: colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSoft,
    marginBottom: 20,
  },
  moodPreview: {
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: "center",
    marginBottom: 24,
  },
  moodPreviewText: {
    fontSize: 17,
    fontWeight: "500",
  },
  questionContainer: {
    marginBottom: 24,
  },
  questionLabel: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 12,
    color: colors.text,
  },
  scaleContainer: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
  },
  scaleLabel: {
    fontSize: 12,
    color: colors.textSoft,
    marginBottom: 8,
  },
  scaleButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 12,
  },
  scaleButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.chip,
    justifyContent: "center",
    alignItems: "center",
  },
  scaleButtonActive: {
    backgroundColor: colors.primary,
  },
  scaleButtonText: {
    fontSize: 14,
    color: colors.textSoft,
    fontWeight: "500",
  },
  scaleButtonTextActive: {
    color: "white",
  },
  textInput: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 14,
    fontSize: 15,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
    minHeight: 80,
    textAlignVertical: "top",
  },
  nextButton: {
    backgroundColor: colors.primary,
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    marginTop: 16,
  },
  nextButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "500",
    letterSpacing: 0.5,
  },
  cameraContainer: {
    flex: 1,
  },
  camera: {
    flex: 1,
  },
  cameraOverlay: {
    flex: 1,
    backgroundColor: "transparent",
    justifyContent: "center",
    alignItems: "center",
  },
  cameraTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "white",
    textShadowColor: "rgba(0, 0, 0, 0.75)",
    textShadowOffset: { width: -1, height: 1 },
    textShadowRadius: 10,
  },
  cameraSubtitle: {
    fontSize: 16,
    color: "white",
    marginTop: 8,
    marginBottom: 40,
    textShadowColor: "rgba(0, 0, 0, 0.75)",
    textShadowOffset: { width: -1, height: 1 },
    textShadowRadius: 10,
  },
  recordButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "white",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 4,
    borderColor: colors.danger,
  },
  recordButtonActive: {
    opacity: 0.7,
  },
  recordButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.danger,
  },
  recordingText: {
    fontSize: 18,
    color: colors.danger,
    fontWeight: "bold",
    marginTop: 20,
    backgroundColor: "white",
    padding: 8,
    borderRadius: 8,
  },
  retakeButton: {
    backgroundColor: colors.neutral,
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    marginTop: 12,
  },
  retakeButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "500",
  },
  summaryCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 8,
    color: colors.text,
  },
  summaryText: {
    fontSize: 14,
    color: colors.textSoft,
    marginBottom: 4,
  },
  saveButton: {
    backgroundColor: colors.primary,
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    marginTop: 16,
  },
  saveButtonDisabled: {
    backgroundColor: "#CFC8BD",
  },
  saveButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "500",
    letterSpacing: 0.5,
  },
  retryLocationButton: {
    backgroundColor: colors.secondary,
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    marginTop: 12,
  },
  retryLocationButtonText: {
    color: "white",
    fontSize: 14,
    fontWeight: "500",
  },
  cancelButton: {
    backgroundColor: colors.neutral,
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    marginTop: 12,
  },
  cancelButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "500",
  },
  permissionText: {
    fontSize: 18,
    textAlign: "center",
    marginBottom: 20,
    color: colors.textSoft,
  },
  permissionButton: {
    backgroundColor: colors.secondary,
    borderRadius: 16,
    padding: 16,
    paddingHorizontal: 32,
  },
  permissionButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "500",
  },
});
