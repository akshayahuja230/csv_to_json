const fs = require('fs');
const readline = require('readline');
const config = require('../config');
const dbService = require('./db.service');
const reportService = require('./report.service');

function deepSet(obj, path, value) {
  const keys = path.split('.');
  let current = obj;

  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i];
    if (current[key] === undefined || current[key] === null) {
      current[key] = {};
    }
    current = current[key];
  }
  
  const lastKey = keys[keys.length - 1];
  if (path === 'age') {
    current[lastKey] = parseInt(value, 10) || null;
  } else {
    current[lastKey] = value;
  }
}

function transformToDbFormat(parsedObj) {
  const { name, age, ...rest } = parsedObj;

  const address = {};
  const additional_info = {};

  for (const key in rest) {
    if (key === 'address') {
      Object.assign(address, rest[key]);
    } else {
      additional_info[key] = rest[key];
    }
  }

  const dbRow = {
    name: `${name?.firstName || ''} ${name?.lastName || ''}`.trim(),
    age: age || null,
    address: address,
    additional_info: additional_info,
  };

  return dbRow;
}

async function processCSV() {
  const filePath = config.csvFilePath;
  if (!fs.existsSync(filePath)) {
    throw new Error(`CSV file not found at path: ${filePath}`);
  }

  const fileStream = fs.createReadStream(filePath);
  const rl = readline.createInterface({
    input: fileStream,
    crlfDelay: Infinity,
  });

  let headers = [];
  let lineCount = 0;
  let batch = [];
  let totalProcessed = 0;

  console.log('Starting CSV processing...');

  for await (const line of rl) {
    if (line.trim() === '') continue;

    const values = line.split(',');

    if (lineCount === 0) {
      headers = values;
    } else {
      const parsedObj = {};
      
      headers.forEach((header, index) => {
        if (values[index]) {
          deepSet(parsedObj, header, values[index]);
        }
      });

      const dbRow = transformToDbFormat(parsedObj);
      batch.push(dbRow);
      
      if (batch.length >= config.batchSize) {
        await dbService.batchInsertUsers(batch);
        totalProcessed += batch.length;
        console.log(`Inserted batch of ${batch.length}. Total: ${totalProcessed}`);
        batch = [];
      }
    }
    lineCount++;
  }

  if (batch.length > 0) {
    await dbService.batchInsertUsers(batch);
    totalProcessed += batch.length;
    console.log(`Inserted final batch of ${batch.length}. Total: ${totalProcessed}`);
  }
  
  console.log('CSV processing complete.');
  console.log('Generating age distribution report...');
  
  const reportData = await dbService.getAgeDistribution();
  reportService.printAgeDistribution(reportData);

  return {
    message: 'Upload and processing complete.',
    totalRecords: totalProcessed,
  };
}

module.exports = {
  processCSV,
};