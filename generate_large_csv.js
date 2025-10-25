const fs = require('fs');
const path = require('path');

// Set this to 50001 or more
const NUM_RECORDS = 55000; 
const FILE_PATH = path.join(__dirname, 'large_sample.csv');
const stream = fs.createWriteStream(FILE_PATH);

function getRandomAge() {
  // Generates a random age from 10 to 89
  return Math.floor(Math.random() * 80) + 10;
}

console.log(`Generating ${NUM_RECORDS} records in ${FILE_PATH}...`);

// Write headers
stream.write('name.firstName,name.lastName,age,address.line1,gender,a.b.c\n');

// Write records
for (let i = 1; i <= NUM_RECORDS; i++) {
  const line = `User,${i},${getRandomAge()},${i} Main St,${i % 2 === 0 ? 'male' : 'female'},test_value_${i}\n`;
  stream.write(line);
}

stream.end();

stream.on('finish', () => {
  console.log(`Successfully created ${FILE_PATH} with ${NUM_RECORDS} records.`);
  console.log('You can now update your .env file and run the app.');
});

stream.on('error', (err) => {
  console.error('Error writing CSV:', err);
});