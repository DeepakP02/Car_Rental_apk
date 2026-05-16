import React, { useState } from 'react';
import { Text, View, StyleSheet, Button, Alert } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Colors } from '../../constants/colors';

export default function QRScannerScreen({ navigation }) {
    const [permission, requestPermission] = useCameraPermissions();
    const [scanned, setScanned] = useState(false);

    if (!permission) {
        // Camera permissions are still loading.
        return <View style={styles.container} />;
    }

    if (!permission.granted) {
        // Camera permissions are not granted yet.
        return (
            <View style={styles.container}>
                <Text style={styles.text}>We need your permission to show the camera</Text>
                <Button onPress={requestPermission} title="grant permission" />
            </View>
        );
    }

    const handleBarCodeScanned = ({ type, data }) => {
        try {
            setScanned(true);
            const parsedData = JSON.parse(data);
            if (parsedData.vehicleId) {
                navigation.replace('QRBooking', { vehicleId: parsedData.vehicleId });
            } else {
                Alert.alert('Invalid QR', 'This QR code is not recognized as a vehicle booking code.');
            }
        } catch (e) {
            // If not JSON, maybe it is just the ID?
            if (data && !isNaN(data)) {
                navigation.replace('QRBooking', { vehicleId: parseInt(data) });
            } else {
                Alert.alert('Scan Error', 'Invalid QR code format');
                setScanned(false);
            }
        }
    };

    return (
        <View style={styles.container}>
            <CameraView
                style={styles.camera}
                facing="back"
                onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
            />
            {scanned && <Button title={'Tap to Scan Again'} onPress={() => setScanned(false)} />}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        backgroundColor: Colors.background,
    },
    text: {
        textAlign: 'center',
        color: Colors.text,
        marginBottom: 20,
        fontSize: 16,
    },
    camera: {
        flex: 1,
    },
});
