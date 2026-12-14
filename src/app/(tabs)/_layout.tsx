import { Tabs } from "expo-router";
import { BottomTabBar } from "expo-router/build/layouts/TabsClient.js";
import { View } from "react-native";

import { Ionicon } from "@/components/ionicon";


export default function Layout() {
    return (
        <Tabs
            tabBar={(props) => (
                <View style={{ backgroundColor: "#0c0d0e" }}>
                  <BottomTabBar {...props} />
                </View>
              )}
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: "#ffffff",
                tabBarInactiveTintColor: "#707070",
                tabBarLabelStyle: {
                  fontSize: 11,
                  fontWeight: "600",
                  marginTop: -2,
                },
                tabBarStyle: {
                  paddingTop: 8,
                  paddingBottom: 8,
                  height: 60,
                  backgroundColor: "#0c0d0e",
                  borderTopWidth: 1,
                  borderTopColor: "#17181c",
                  elevation: 0,
                },
              }}
        >
            <Tabs.Screen
                name="index"
                options={{
                title: "Home",
                tabBarIcon: ({ color, size }) => (
                     <Ionicon name="person-outline" size={size} color={color} />
                )  
                }}
            />
        </Tabs>
    )
}