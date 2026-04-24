---
title: Quick Start Docker
---

# Quick Start: Docker

This guide will get you up and running with FasterChat using Docker. This is the recommended method for most users.

## Prerequisites

- [Docker](https://docs.docker.com/get-docker/) installed and running on your system.

## One-Command Setup

1.  **Clone the repository:**

    ```bash
    git clone https://github.com/your-repo/FasterChat.git
    cd FasterChat
    ```

2.  **Run the Docker Compose command:**

    ```bash
    docker-compose up -d
    ```

That's it! The application will be available at [http://localhost:3000](http://localhost:3000).

## What's Included

The `docker-compose.yml` file starts the following services:

-   **`app`**: The main FasterChat application.
-   **`db`**: A PostgreSQL database for storing user data, conversations, and settings.

## Next Steps

-   [First-Time Setup](./first-time-setup.md)