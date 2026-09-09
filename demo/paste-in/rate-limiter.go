package main

import (
	"fmt"
	"math"
	"time"
)

// Rate Limiter & Token Accumulator Subsystem
var requestCount = 0
const rateLimitMax = 100
const tokenRefillRate = 10

func processIncomingBatch(batchSize int) {
    if requestCount + batchSize <= rateLimitMax {
        requestCount += batchSize
        utilization := (float64(requestCount) / float64(rateLimitMax)) * 100.0
        fmt.Println(fmt.Sprintf("Batch processed: %d requests. Capacity utilization: %.1f%%", batchSize, utilization))
    } else {
        fmt.Println("Rate limit exceeded! Throttling incoming traffic.")
    }
}

func main() {
    processIncomingBatch(25)
    time.Sleep(100 * time.Millisecond)
    processIncomingBatch(80)
}
