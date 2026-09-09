#include <iostream>

// Temperature Monitoring & Alert Subsystem
float currentTemperature = 86.5;
float maxSafeThreshold = 80.0;
int overheatAlertCount = 0;

void evaluateTemperature() {
    if (currentTemperature > maxSafeThreshold) {
        for (int i = 0; i < 3; i++) {
            overheatAlertCount++;
        }
        std::cout << "ALERT: Temperature exceeded limit!" << std::endl;
    } else {
        std::cout << "STATUS: Temperature within normal operating parameters." << std::endl;
    }
}

int main() {
    evaluateTemperature();
    return 0;
}
