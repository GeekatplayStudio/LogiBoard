// Arduino Device Lab Controller (WiFi & Sensor Telemetry)
const int sensorPin = A0;
const float alertThreshold = 75.0;
int anomalyCount = 0;

void setup() {
    Serial.begin(115200);
    delay(500);
    Serial.println("Initializing Device Lab Sensor Node...");
}

void loop() {
    float sensorValue = (analogRead(sensorPin) / 1023.0) * 100.0;

    if (sensorValue > alertThreshold) {
        anomalyCount++;
        Serial.print("ANOMALY DETECTED: ");
        Serial.print(sensorValue);
        Serial.print(" | Total Events: ");
        Serial.println(anomalyCount);
    }

    delay(1000);
}
