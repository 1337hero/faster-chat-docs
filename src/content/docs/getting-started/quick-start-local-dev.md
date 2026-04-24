---
title: Quick Start Local Dev
---

# Quick Start: Local Development

This guide is for developers who want to run FasterChat in a local development environment. This is ideal for contributing to the project or for running on systems where Docker is not available.

## Prerequisites

- [Bun](https://bun.sh/) installed on your system.
- [Node.js](https://nodejs.org/en) (LTS version) installed.
- A running PostgreSQL database.

## Setup Instructions

1.  **Clone the repository:**

    ```bash
    git clone https://github.com/your-repo/FasterChat.git
    cd FasterChat/app
    ```

2.  **Install dependencies:**

    ```bash
    bun install
    ```

3.  **Set up environment variables:**

    Create a `.env` file in the `app` directory and add the following:

    ```env
    DATABASE_URL="postgresql://user:password@localhost:5432/fasterchat"
    # Add other necessary environment variables
    ```

4.  **Run database migrations:**

    ```bash
    bun prisma migrate dev
    ```

5.  **Start the development server:**

    ```bash
    bun dev
    ```

The application will be available at [http://localhost:3000](http://localhost:3000).

## Next Steps

-   [First-Time Setup](./first-time-setup.md)