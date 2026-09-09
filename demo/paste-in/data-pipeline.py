import json

# Data Processing & Aggregation Pipeline
raw_sensor_readings = "10,25,40,25,60,75,90"
delimiter = ","

# Tokenize and compute statistics
tokens = raw_sensor_readings.split(delimiter)
numeric_values = [float(val) for val in tokens if val.strip()]

count = len(numeric_values)
total_sum = sum(numeric_values)
average_value = total_sum / count if count > 0 else 0
peak_value = max(numeric_values) if count > 0 else 0

# Format telemetry summary
telemetry_summary = f"Processed {count} readings. Average: {average_value:.2f}, Peak: {peak_value:.2f}"
output_payload = json.dumps({"summary": telemetry_summary, "valid": True})

print(output_payload)
