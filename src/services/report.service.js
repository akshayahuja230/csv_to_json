function printAgeDistribution(data) {
  const { 
    total_users, 
    group_lt_20, 
    group_20_40, 
    group_40_60, 
    group_gt_60 
  } = data;

  const total = parseInt(total_users, 10);
  if (total === 0) {
    console.log('No user data found to generate report.');
    return;
  }

  const pct = (count) => ((parseInt(count, 10) / total) * 100).toFixed(2);

  const report = [
    { 'Age-Group': '< 20', '% Distribution': pct(group_lt_20) },
    { 'Age-Group': '20 to 40', '% Distribution': pct(group_20_40) },
    { 'Age-Group': '40 to 60', '% Distribution': pct(group_40_60) },
    { 'Age-Group': '> 60', '% Distribution': pct(group_gt_60) },
  ];

  console.log('\n--- Age Distribution Report ---');
  console.table(report);
  console.log('-------------------------------\n');
}

module.exports = {
  printAgeDistribution,
};