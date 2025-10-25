# CSV to JSON Processor

This is a Node.js (Express.js) application built for the Kelp coding challenge. The application provides an API endpoint that reads a CSV file from a configurable location, parses it using custom logic, transforms the data into nested JSON objects, and uploads the results in efficient batches to a PostgreSQL database.

After a successful upload, the application queries the database to generate and print an age distribution report to the console.

## Features

*   **High-Performance Streaming:** Processes large CSV files (>50,000 records) using Node.js streams (`fs.createReadStream` and `readline`) to maintain a low memory footprint.
    
*   **Custom CSV Parser:** Implements custom CSV parsing logic to handle dot-notation headers without relying on external NPM packages, as per the challenge requirements.
    
*   **Dot-Notation Handling:** Correctly parses headers with "infinite depth" (e.g., `a.b.c.d`) into nested JSON objects.
    
*   **Batch Database Inserts:** Inserts data into PostgreSQL in configurable batches (e.g., 1000 rows at a time) for high-speed uploads.
    
*   **Dynamic JSON Mapping:** Correctly maps mandatory fields (`name`, `age`) and dynamically groups remaining fields into `address` (jsonb) and `additional_info` (jsonb) columns.
    
*   **Age Distribution Report:** Calculates and displays the final age distribution report on the console after the upload is complete.
    

## Prerequisites

Before you begin, ensure you have the following installed:

*   [Node.js](https://nodejs.org/) (v18.x or later)
    
*   [npm](https://www.npmjs.com/) (Node Package Manager)
    
*   [PostgreSQL](https://www.postgresql.org/download/) (v15 or later)
    

* * *

## Installation & Setup

A step-by-step guide to get the application running.

### 1\. Clone the Repository

Bash

    git clone https://github.com/your-username/kelp-challenge.git
    cd kelp-challenge

### 2\. Install Dependencies

Install the required npm packages.

Bash

    npm install

### 3\. Set Up the Database

You must create the database and the required table in PostgreSQL.

1.  Log in to PostgreSQL (e.g., using `psql` or pgAdmin).
    
2.  Create the database:
    
    SQL
    
        CREATE DATABASE kelp_challenge;
    
3.  Connect to your new database and run the table script:
    
    SQL
    
        CREATE TABLE public.users (
          "name" varchar NOT NULL, -- $(name=firstName+lastName)$
          age int4 NOT NULL, 
          address jsonb NULL,
          additional_info jsonb NULL, 
          id serial4 NOT NULL
        );
    

### 4\. Configure Environment Variables

Create a `.env` file in the root of the project. This file stores your database credentials and file paths.

Copy the following into your `.env` file and replace the placeholders with your local configuration:

Ini, TOML

    # Server
    PORT=3000
    
    # CSV File Path (Use absolute path or relative to project root)
    CSV_FILE_PATH=./sample.csv
    
    # PostgreSQL Database
    DB_USER=postgres
    DB_HOST=localhost
    DB_DATABASE=kelp_challenge
    DB_PASSWORD=your_postgres_password
    DB_PORT=5432
    
    # Processing
    BATCH_SIZE=1000

* * *

## Running the Application

Once configured, you can start the server.

Bash

    npm start

The console will show:

Server running on http://localhost:3000
    Using CSV file: ./sample.csv

## Usage (API Endpoint)

To trigger the CSV processing, you must send a `POST` request to the `/api/upload` endpoint.

You can use `curl` or an API client like Postman.

### Using cURL

Open a new terminal (while the server is running) and execute:

Bash

    curl -X POST http://localhost:3000/api/upload

### What to Expect

1.  **Immediate Response:** You will get an immediate `202 Accepted` response in your `curl` terminal:
    
    JSON
    
        {
          "message": "Processing started. Check server console for completion report."
        }
    
2.  **Console Output:** Watch the terminal where your server is running (`npm start`). You will see the progress in real-time:
    
    Starting CSV processing...
        Database connection pool created.
        Inserted batch of 1000. Total: 1000
        ...
        Inserted final batch of 5. Total: 50005
        CSV processing complete.
        Generating age distribution report...
        
        --- Age Distribution Report ---
        ┌─────────┬────────────┬────────────────┐
        │ (index) │ Age-Group  │ % Distribution │
        ├─────────┼────────────┼────────────────┤
        │ 0       │ '< 20'     │ '19.85'        │
        │ 1       │ '20 to 40' │ '25.10'        │
        │ 2       │ '40 to 60' │ '25.05'        │
        │ 3       │ '> 60'     │ '30.00'        │
        └─────────┴────────────┴────────────────┘
        -------------------------------
        
        Background processing finished successfully. { message: 'Upload and processing complete.', totalRecords: 50005 }
    

## Assumptions

As requested by the challenge documentation, here are the assumptions made:

1.  **CSV Format:** The CSV file is assumed to be well-formed. Specifically, it's assumed that commas (`,`) are _only_ used as delimiters and are not present within any data fields (e.g., `"123, Main St"` is not supported by the simple `line.split(',')` parser).
    
2.  **Header Integrity:** The first line of the CSV is always the header.
    
3.  **Property Grouping:** As per the spec, all sub-properties of a complex object (e.g., `address.line1`, `address.line2`) are placed next to each other in the CSV.
    
4.  **Data Integrity:** The mandatory fields `name.firstName`, `name.lastName`, and `age` are expected to exist. If `age` is missing or not a number, it will be stored as `null`. If name fields are missing, the `name` column will be stored as an empty string.