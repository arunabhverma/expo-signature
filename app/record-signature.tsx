import { CANVAS_ASPECT_RATIO } from "@/constants/canvas";
import { useTheme } from "@react-navigation/native";
import { Canvas, Path, Skia, SkPath } from "@shopify/react-native-skia";
import { router } from "expo-router";
import React, { useState } from "react";
import { Button, StyleSheet, Text, View } from "react-native";
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import { useSharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

type Point = { x: number; y: number };
type Stroke = {
  points: Point[];
  color: string;
};

export default function Index() {
  const theme = useTheme();
  const [hasDrawn, setHasDrawn] = useState(false);

  const currentPath = useSharedValue<SkPath>(Skia.Path.Make());

  const allStrokes = useSharedValue<Stroke[]>([]);
  const currentStrokePoints = useSharedValue<Point[]>([]);

  const updateHasDrawn = (drawn: boolean) => {
    setHasDrawn(drawn);
  };

  const panGesture = Gesture.Pan()
    .averageTouches(true)
    .maxPointers(1)
    .onBegin((e) => {
      const p = currentPath.get().copy();
      p.moveTo(e.x, e.y);
      p.lineTo(e.x, e.y);
      currentPath.set(p);

      currentStrokePoints.set([{ x: e.x, y: e.y }]);
    })
    .onChange((e) => {
      const p = currentPath.get().copy();
      p.lineTo(e.x, e.y);
      currentPath.set(p);

      currentStrokePoints.get().push({ x: e.x, y: e.y });
    })
    .onEnd(() => {
      const newStroke: Stroke = {
        points: currentStrokePoints.get(),
        color: theme.colors.text,
      };
      allStrokes.set([...allStrokes.get(), newStroke]);
      currentStrokePoints.set([]);
      scheduleOnRN(updateHasDrawn, true);
    });

  const handleClear = () => {
    currentPath.set(Skia.Path.Make());
    allStrokes.set([]);
    currentStrokePoints.set([]);
    setHasDrawn(false);
  };

  const handleSave = () => {
    const strokesToSave = allStrokes.get();
    router.push({
      pathname: "/play-signature",
      params: { signature: JSON.stringify(strokesToSave) },
    });
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View style={styles.container}>
        <View style={[styles.card]}>
          <View
            style={[styles.canvasWrapper, { borderColor: theme.colors.border }]}
          >
            <GestureDetector gesture={panGesture}>
              <View style={styles.canvasContainer}>
                <Canvas style={styles.svg}>
                  <Path
                    path={currentPath}
                    style="stroke"
                    strokeWidth={2}
                    strokeCap="round"
                    strokeJoin="round"
                    color={theme.colors.text}
                  />
                </Canvas>

                {!hasDrawn && (
                  <View style={styles.placeholderContainer}>
                    <Text
                      style={[
                        styles.placeholderText,
                        { color: theme.colors.border },
                      ]}
                    >
                      Sign Here
                    </Text>
                  </View>
                )}
              </View>
            </GestureDetector>
          </View>

          <View style={styles.actionButtons}>
            <Button title="Save" onPress={handleSave} disabled={!hasDrawn} />
            <Button
              title="Clear"
              onPress={handleClear}
              color={theme.colors.notification}
            />
          </View>
        </View>
      </View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    width: "100%",
    aspectRatio: CANVAS_ASPECT_RATIO,
  },
  canvasWrapper: {
    width: "100%",
    height: "100%",
    position: "relative",
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 16,
    overflow: "hidden",
  },
  canvasContainer: {
    flex: 1,
  },
  svg: {
    flex: 1,
  },
  placeholderContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    zIndex: -1,
  },
  placeholderText: {
    fontSize: 24,
  },
  actionButtons: {
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 10,
    marginTop: 10,
  },
});
