import { CANVAS_ASPECT_RATIO } from "@/constants/canvas";
import { useTheme } from "@react-navigation/native";
import { Canvas, Path, Skia, SkPath } from "@shopify/react-native-skia";
import { useLocalSearchParams } from "expo-router";
import React, { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import {
  Easing,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnUI } from "react-native-worklets";

type Point = { x: number; y: number };
type Stroke = {
  points: Point[];
  color: string;
};

const getBounds = (strokes: Stroke[]) => {
  "worklet";
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  strokes.forEach((stroke) => {
    stroke.points.forEach((p) => {
      minX = Math.min(minX, p.x);
      minY = Math.min(minY, p.y);
      maxX = Math.max(maxX, p.x);
      maxY = Math.max(maxY, p.y);
    });
  });

  if (minX === Infinity) return { minX: 0, minY: 0, maxX: 0, maxY: 0 };

  return { minX, minY, maxX, maxY };
};

const normalizeSignature = (
  strokes: Stroke[],
  canvasWidth: number,
  canvasHeight: number,
  padding = 10,
): Stroke[] => {
  "worklet";
  const { minX, minY, maxX, maxY } = getBounds(strokes);

  const sigWidth = maxX - minX;
  const sigHeight = maxY - minY;

  if (sigWidth === 0 || sigHeight === 0) return strokes;

  const scale = Math.min(
    (canvasWidth - padding * 2) / sigWidth,
    (canvasHeight - padding * 2) / sigHeight,
  );

  const offsetX = (canvasWidth - sigWidth * scale) / 2 - minX * scale;
  const offsetY = (canvasHeight - sigHeight * scale) / 2 - minY * scale;

  return strokes.map((stroke) => ({
    ...stroke,
    points: stroke.points.map((p) => ({
      x: p.x * scale + offsetX,
      y: p.y * scale + offsetY,
    })),
  }));
};

const CANVAS_WIDTH = 150;
const CANVAS_HEIGHT = CANVAS_WIDTH / CANVAS_ASPECT_RATIO;
const DELAY = 1000;
const SIGNATURE_SPEED_POINTS_PER_SEC = 100;

export default function PlaySignature() {
  const theme = useTheme();
  const { bottom } = useSafeAreaInsets();
  const { signature } = useLocalSearchParams();

  const skiaPath = useSharedValue<SkPath>(Skia.Path.Make());
  const progress = useSharedValue(0);

  useEffect(() => {
    if (typeof signature === "string") {
      scheduleOnUI((sigString: string) => {
        try {
          const parsedSignature: Stroke[] = JSON.parse(sigString);

          if (!parsedSignature || parsedSignature.length === 0) {
            return;
          }

          const normalized = normalizeSignature(
            parsedSignature,
            CANVAS_WIDTH,
            CANVAS_HEIGHT,
          );

          const path = Skia.Path.Make();
          let pointsCount = 0;

          normalized.forEach((stroke) => {
            if (stroke.points.length > 0) {
              path.moveTo(stroke.points[0].x, stroke.points[0].y);
              pointsCount++;
              for (let i = 1; i < stroke.points.length; i++) {
                path.lineTo(stroke.points[i].x, stroke.points[i].y);
                pointsCount++;
              }
            }
          });

          skiaPath.value = path;

          const duration = Math.max(
            1000,
            (pointsCount / SIGNATURE_SPEED_POINTS_PER_SEC) * 1000,
          );

          progress.value = 0;
          progress.value = withDelay(
            DELAY,
            withTiming(1, {
              duration: duration,
              easing: Easing.linear,
            }),
          );
        } catch (e) {
          console.log("Error playing signature:", e);
        }
      }, signature);
    }
  }, [signature]);

  return (
    <View style={[styles.container, { paddingBottom: bottom }]}>
      <View />
      <View style={{ justifyContent: "center" }}>
        <Text
          style={{
            color: theme.colors.text,
            fontSize: 20,
            opacity: 0.5,
            textAlign: "center",
          }}
        >
          Animate Signature
        </Text>
      </View>

      <View style={{}}>
        <Text
          style={[
            styles.footerText,
            { color: theme.colors.text, marginBottom: 10 },
          ]}
        >
          Made by Arunabh Verma
        </Text>

        <View style={styles.card}>
          <View style={styles.canvasWrapper}>
            <Canvas style={styles.canvas}>
              <Path
                path={skiaPath}
                start={0}
                end={progress}
                color={theme.colors.text}
                style="stroke"
                strokeWidth={1}
                strokeJoin="round"
                strokeCap="round"
              />
            </Canvas>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
  },
  card: {
    aspectRatio: CANVAS_ASPECT_RATIO,
    width: CANVAS_WIDTH,
    borderRadius: 12,
  },
  canvasWrapper: {
    flex: 1,
    overflow: "hidden",
  },
  canvas: {
    flex: 1,
  },
  footerText: {
    fontSize: 12,
    opacity: 0.5,
  },
});
