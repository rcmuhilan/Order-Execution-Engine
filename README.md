# 🚀 Order Execution Engine Simulator

A high-performance dashboard simulating a complex Solana-based order execution pipeline. This project demonstrates a production-grade architecture using **React**, **TypeScript**, and a simulated **Node.js/BullMQ/Redis** backend.

![Order Engine UI](https://img.shields.io/badge/UI-Tailwind_CSS-blue)
![Engine](https://img.shields.io/badge/Engine-BullMQ_Simulation-orange)
![DEX](https://img.shields.io/badge/DEX-Raydium_%2F_Meteora-green)

## 📖 Overview

The **Order Execution Engine** is designed to handle high-frequency market orders with a robust routing and retry system. While running entirely in the browser for this demonstration, the logic mirrors a real-world backend implementation:

1.  **API Submission**: Orders are received and pushed to a persistent queue (Redis).
2.  **Worker Processing**: Concurrent workers pick up jobs to prevent bottlenecks.
3.  **DEX Routing**: Real-time price discovery between Raydium and Meteora (simulated).
4.  **Transaction Lifecycle**: Multi-stage state machine (Routing → Building → Submitted → Confirmed).
5.  **Error Handling**: Automated exponential backoff and retry logic for failed transactions.

## 🏗️ Architecture

The application is structured to decouple the UI from the execution logic:

-   **Frontend (`/App.tsx`)**: A real-time monitoring dashboard with terminal-style logs and performance metrics.
-   **Mock Backend (`/services/mockBackend.ts`)**: Simulates a Fastify server and BullMQ workers.
-   **State Machine**: Manages the complex lifecycle of a trade, handling network delays and "on-chain" confirmation times.
-   **DEX Router**: A simulation of a quote aggregator that finds the best price between liquidity pools.

## ✨ Key Features

-   **⚡ High Concurrency**: Simulated worker pool (max 10 concurrent jobs) to handle traffic bursts.
-   **📊 Real-time Metrics**: Track average execution time, success rate, and queue depth.
-   **📟 Terminal Logs**: View raw system logs directly from the "server" to debug the routing logic.
-   **🔄 Intelligent Retries**: Orders that fail due to slippage or network issues are automatically requeued with backoff.
-   **🧪 Traffic Simulator**: Built-in "Traffic" button to stress-test the queue management system.

## 🛠️ Tech Stack

-   **Framework**: React 19 (ESM)
-   **Styling**: Tailwind CSS
-   **Language**: TypeScript (Strict Mode)
-   **State Management**: Observer-based backend subscription model
-   **Icons/Fonts**: Inter & JetBrains Mono for that "developer-first" aesthetic

## 🚀 Getting Started

Simply open `index.html` in a modern browser. The application is self-contained and requires no external dependencies or build steps thanks to ESM imports.

---
