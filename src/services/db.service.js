const db = require('../config/db');

async function batchInsertUsers(users) {
  if (users.length === 0) return;

  const client = await db.getClient();
  try {
    await client.query('BEGIN');

    const values = [];
    const valuePlaceholders = [];
    let paramIndex = 1;

    for (const user of users) {
      valuePlaceholders.push(
        `($${paramIndex++}, $${paramIndex++}, $${paramIndex++}, $${paramIndex++})`
      );
      
      values.push(
        user.name,
        user.age,
        JSON.stringify(user.address),      
        JSON.stringify(user.additional_info)
      );
    }

    const queryText = `
      INSERT INTO public.users (name, age, address, additional_info)
      VALUES ${valuePlaceholders.join(', ')}
    `;

    await client.query(queryText, values);

    await client.query('COMMIT');
  } catch (e) {
    await client.query('ROLLBACK');
    console.error('Error during batch insert, rolling back.', e.stack);
    throw e;
  } finally {
    client.release();
  }
}

async function getAgeDistribution() {
  const queryText = `
    SELECT
      COUNT(*) AS total_users,
      COUNT(CASE WHEN age < 20 THEN 1 END) AS group_lt_20,
      COUNT(CASE WHEN age >= 20 AND age <= 40 THEN 1 END) AS group_20_40,
      COUNT(CASE WHEN age > 40 AND age <= 60 THEN 1 END) AS group_40_60,
      COUNT(CASE WHEN age > 60 THEN 1 END) AS group_gt_60
    FROM public.users;
  `;
  
  try {
    const { rows } = await db.query(queryText);
    return rows[0];
  } catch (e) {
    console.error('Error getting age distribution:', e.stack);
    throw e;
  }
}

module.exports = {
  batchInsertUsers,
  getAgeDistribution,
};