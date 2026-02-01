import { useTheme } from "@react-navigation/native";
import { Link } from "expo-router";
import React from "react";
import { StyleSheet, View } from "react-native";

export default function index() {
  const theme = useTheme();
  return (
    <View style={styles.container}>
      <Link href="/record-signature" style={{ color: theme.colors.text }}>
        Record Signature
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
