const dotenv = require('dotenv');
dotenv.config();

module.exports = {
    port: process.env.PORT || 3000,
    csvFilePath: process.env.CSV_FILE_PATH,
    batchSize: parseInt(process.env.BATCH_SIZE, 10) || 1000,

    db: {
        user: process.env.DB_USER,
        host: process.env.DB_HOST,
        database: process.env.DB_DATABASE,
        password: process.env.DB_PASSWORD,
        port: parseInt(process.env.DB_PORT, 10) || 5432
    }
}