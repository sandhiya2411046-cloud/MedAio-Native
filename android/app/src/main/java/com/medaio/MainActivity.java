package com.medaio;

import android.os.Bundle;
import com.facebook.react.ReactActivity;
import com.facebook.react.ReactActivityDelegate;
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint;
import com.facebook.react.defaults.DefaultReactActivityDelegate;

/**
 * MedAio Main Activity
 * Entry point for the React Native app.
 */
public class MainActivity extends ReactActivity {

    @Override
    protected String getMainComponentName() {
        return "MedAio";
    }

    @Override
    protected ReactActivityDelegate createReactActivityDelegate() {
        return new DefaultReactActivityDelegate(
            this,
            getMainComponentName(),
            DefaultNewArchitectureEntryPoint.getFabricEnabled()
        );
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // SplashScreen.show(this); // Enable if using react-native-splash-screen
        super.onCreate(savedInstanceState);
    }
}
