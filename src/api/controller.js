const csvService = require('../services/csv.service');

async function uploadCSV(req, res) {
  try {
    res.status(202).json({ 
      message: 'Processing started. Check server console for completion report.' 
    });
    
    csvService.processCSV()
      .then(result => {
        console.log('Background processing finished successfully.', result);
      })
      .catch(err => {
        console.error('Background processing failed:', err);
      });

  } catch (error) {
    console.error('Error starting CSV processing:', error.message);
    res.status(500).json({ error: error.message });
  }
}

module.exports = {
  uploadCSV,
};